#!/usr/bin/env python
"""Compute exact IIT 4.0 (2026) data for every 3-unit network and binary state.

Run: cd /workspace/pyphi-playground && .venv/bin/python compute_site_data.py
"""
import os

os.environ.setdefault("PYPHI_WELCOME_OFF", "1")

import itertools
import json
import platform
from importlib.metadata import distribution, version

import numpy as np
import pyphi

from explore_pyphi import ABC, HERE, all_subsets, experiments, purview


def num(x):
    return round(float(x), 6)


def labels(units):
    return [str(x) for x in units]


def serialize_distinctions(analysis):
    if analysis.distinctions is None:
        return []
    result = []
    for d in analysis.distinctions:
        result.append({
            "mechanism": str(d.mechanism_label),
            "cause": purview(d.cause, ABC),
            "effect": purview(d.effect, ABC),
            "phi": num(d.phi),
        })
    return result


def serialize(analysis):
    distinctions = serialize_distinctions(analysis)
    return {
        "phi": num(analysis.phi),
        "big_phi": num(analysis.big_phi),
        "distinctions_count": len(distinctions),
        "relations_count": int(analysis.relations.num_relations()) if analysis.relations is not None else 0,
        "distinctions": distinctions,
    }


def main():
    exps = experiments()
    selected = [("feedforward", exps[0]), ("recurrent", exps[1]), ("fig1a", exps[2])]
    networks = []
    formalism = None

    for key, exp in selected:
        sub = exp.substrate
        # Read the actual transition table through PyPhi's documented substrate TPM.
        edges = []
        cm = np.asarray(sub.cm)
        for i in range(3):
            for j in range(3):
                if cm[i, j]:
                    edge = {"source": ABC[i], "target": ABC[j]}
                    if exp.weights:
                        edge["weight"] = exp.weights[(ABC[i], ABC[j])]
                    else:
                        edge["copy_probability"] = 0.9
                    edges.append(edge)

        states = []
        for state in itertools.product((0, 1), repeat=3):
            cache = {}

            def analyze(units):
                nonlocal formalism
                units = tuple(units)
                if units not in cache:
                    cache[units] = pyphi.analyze(sub, state, subset=units, mip_search="EXACT", progress=False)
                    formalism = str(cache[units].formalism)
                    if "2026" not in formalism:
                        raise RuntimeError(f"Unexpected formalism: {formalism}")
                return cache[units]

            found = sub.complexes(state, progress=False)
            complexes = []
            for c in found:
                units = labels(c.unit_labels)
                a = analyze(units)
                data = serialize(a)
                if abs(float(c.phi) - float(a.phi)) > 1e-9:
                    raise RuntimeError("Complex and analysis disagree")
                complexes.append({
                    "unit_labels": units,
                    "phi": num(c.phi),
                    "big_phi": data["big_phi"],
                    "distinctions_count": data["distinctions_count"],
                    "relations_count": data["relations_count"],
                    "distinctions": data["distinctions"],
                    "excluded": [
                        {"unit_labels": [ABC[i] for i in x.unit_indices], "phi": num(x.phi)}
                        for x in c.excluded
                    ],
                })

            whole = analyze(ABC)
            candidates = []
            for sia in sub.all_sias(state, progress=False):
                sia_obj = getattr(sia, "sia", sia)
                candidates.append({
                    "unit_labels": labels(sia_obj.unit_labels),
                    "phi": num(sia_obj.phi),
                })

            complex_sets = [tuple(c["unit_labels"]) for c in complexes]
            row = {
                "state": list(state),
                "next_on_probability": [num(v) for v in sub.tpm.row(state)[:, 1]],
                "complexes": complexes,
                "ties": len(found.ties),
                "whole": {
                    "unit_labels": list(ABC),
                    "is_complex": tuple(ABC) in complex_sets,
                    **serialize(whole),
                },
                "candidates": candidates,
            }
            states.append(row)
            print(key, state, [(c["unit_labels"], c["phi"], c["big_phi"]) for c in complexes],
                  "whole", row["whole"]["phi"], row["whole"]["big_phi"], flush=True)

        networks.append({
            "key": key,
            "title": exp.title if key != "fig1a" else "IIT 4.0 Fig. 1A",
            "unit_labels": list(ABC),
            "connectivity": cm.astype(int).tolist(),
            "edges": edges,
            "states": states,
        })

    direct_url = distribution("pyphi").read_text("direct_url.json")
    dataset = {
        "metadata": {
            "pyphi_version": version("pyphi"),
            "pyphi_commit": json.loads(direct_url)["vcs_info"]["commit_id"] if direct_url else None,
            "python_version": platform.python_version(),
            "formalism": formalism,
            "mip_search": "EXACT",
            "rounding_decimals": 6,
            "notation": "phi = system integrated information (φₛ); big_phi = structure integrated information (Φ). State order is (A, B, C). In distinctions, uppercase means ON and lowercase means OFF.",
            "reproduce": ".venv/bin/python compute_site_data.py",
        },
        "networks": networks,
    }
    (HERE / "site_data.json").write_text(json.dumps(dataset, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print("Saved site_data.json", flush=True)


if __name__ == "__main__":
    main()
