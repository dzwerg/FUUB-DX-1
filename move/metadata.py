import json
from pathlib import Path
params=json.loads(Path(__file__).with_name('module.json').read_text())['capabilities']['chain_params']
for name,value in [('params',params),('hierarchy',{'levels':{'root':{'name':'FUUB DX-1','params':params}}})]:
    print('constexpr char '+name+'[]=R"('+json.dumps(value,separators=(',',':'))+')";')
