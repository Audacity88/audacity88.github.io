export const PYPHI_SNIPPET = `import numpy as np
import pyphi

pyphi.config.progress_bars = False

# Default formalism in PyPhi 2.0 is IIT_4_0_2026.
# These three substrates match the networks on this page.

def copy_tpm(sources, p_copy=0.9, fair=()):
    """sources[j] is the unit that unit j copies. fair units ignore their inputs.

    PyPhi stores TPM rows with the first unit changing fastest:
    (0,0,0), (1,0,0), (0,1,0), ...
    """
    rows = []
    for index in range(8):
        state = ((index >> 0) & 1, (index >> 1) & 1, (index >> 2) & 1)
        row = []
        for unit in range(3):
            if unit in fair:
                row.append(0.5)
            else:
                src = sources[unit]
                row.append(p_copy if state[src] == 1 else 1.0 - p_copy)
        rows.append(row)
    return np.array(rows)

# Feedforward: A is a fair coin, B copies A, C copies B.
feedforward = pyphi.Substrate(
    copy_tpm(sources=(0, 0, 1), fair=(0,)),
    cm=[[0, 1, 0],
        [0, 0, 1],
        [0, 0, 0]],
    unit_labels=("A", "B", "C"),
)

# Recurrent ring: A copies C, B copies A, C copies B.
recurrent = pyphi.Substrate(
    copy_tpm(sources=(2, 0, 1)),
    cm=[[0, 1, 0],
        [0, 0, 1],
        [1, 0, 0]],
    unit_labels=("A", "B", "C"),
)

# IIT 4.0 textbook network, Albantakis et al. 2023 Fig. 1A.
fig1a = pyphi.examples.iit4_2023_fig1a_substrate()

substrate = fig1a
state = (0, 1, 1)

# Complexes: recursive exclusion over every subset.
for complex_ in substrate.complexes(state, progress=False):
    print(complex_.unit_labels, float(complex_.phi))

# Analyze one candidate. subset= does not check whether it is a complex.
analysis = pyphi.analyze(
    substrate,
    state,
    subset=("A", "B"),
    mip_search="EXACT",
    progress=False,
)
print(analysis.formalism)          # IIT_4_0_2026
print("phi_s", float(analysis.phi))
print("Phi", float(analysis.big_phi))
for distinction in analysis.distinctions:
    print(
        distinction.mechanism_label,
        "cause", distinction.cause_purview_label,
        "effect", distinction.effect_purview_label,
        "phi_d", float(distinction.phi),
    )
`
