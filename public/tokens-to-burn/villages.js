const scenarios = [
  {seed:11, split:'even', on:[[100,2],[189,24],[231,15]], off:[], totals:[[165,268],[272,128],[144,152]]},
  {seed:29, split:'even', on:[[85,23],[160,11],[166,21],[171,18],[187,10],[228,16]], off:[], totals:[[135,290],[260,141],[147,168]]},
  {seed:47, split:'even', on:[[107,5],[133,11],[133,27],[137,26],[184,4]], off:[], totals:[[163,339],[171,120],[164,174]]},
  {seed:83, split:'even', on:[[89,31],[196,24],[238,9]], off:[], totals:[[176,286],[194,100],[166,192]]},
  {seed:11, split:'concentrated', on:[[116,3],[145,11],[147,13],[168,24],[191,21]], off:[], totals:[[146,253],[323,119],[131,179]]},
  {seed:29, split:'concentrated', on:[[33,26],[90,18],[146,25],[155,16],[217,6],[227,4]], off:[], totals:[[131,285],[264,141],[148,166]]},
  {seed:47, split:'concentrated', on:[[126,11],[172,25],[178,26]], off:[], totals:[[182,289],[219,136],[155,167]]},
  {seed:83, split:'concentrated', on:[[95,15],[110,5],[112,7],[117,12]], off:[[137,9]], totals:[[135,244],[208,131],[163,185]]}
];

const modes = ['on', 'off'];
for (const mode of modes) {
  const village = document.getElementById(mode);
  for (const run of scenarios) {
    for (let index = 0; index < 32; index++) {
      const mark = document.createElement('i');
      if (run[mode].some(([,agent]) => agent === index)) mark.className = 'lost';
      village.append(mark);
    }
  }
  const deaths = village.querySelectorAll('.lost').length;
  document.getElementById(mode + '-count').textContent = `${deaths} of 256 died`;
}
