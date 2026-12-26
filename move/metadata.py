import json
from pathlib import Path
import sys
root=Path(__file__).parent
module=json.loads((root/'module.json').read_text())
params=module['capabilities']['chain_params']
params.insert(0,dict(key='factory',name='Preset',type='enum',
                     options=json.loads((root/'factory.json').read_text()),access='write'))
if len(sys.argv)>1:
    Path(sys.argv[1]).write_text(json.dumps(module,indent=2))
for name,value in [('params',params),('hierarchy',{'levels':{'root':{'name':'FUUB DX-1','params':params}}})]:
    text=json.dumps(value,separators=(',',':'))
    assert len(text)<4096
    print('constexpr char '+name+'[]=R"('+text+')";')
