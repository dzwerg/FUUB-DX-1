"""Metadata checks only, no substitute for xcodebuild or a device."""
from pathlib import Path
import plistlib
import yaml

root = Path(__file__).resolve().parent
project = yaml.safe_load((root/'project.yml').read_text())
targets = project['targets']
app = targets['FuubMobile']
unit = targets['FuubInstrument']
for target in [app,unit]:
    assert target['platform']=='iOS'
    for sdk in ['CoreGraphics','CoreAudioKit','UIKit']:
        assert {'sdk':sdk+'.framework'} in target['dependencies']
    assert '../ui/panel.cpp' in target['sources']
    for source in target['sources']:
        assert (root/source).is_file()
for header in ['Editor.h', 'Simulator.h']:
    assert (root/header).is_file()
    assert f'#import "{header}"' in (root/'App.mm').read_text(encoding='utf-8')
assert {'target':'FuubInstrument','embed':True} in app['dependencies']
assert unit['settings']['PRODUCT_BUNDLE_IDENTIFIER'].startswith(
    app['settings']['PRODUCT_BUNDLE_IDENTIFIER']+'.')
for target in [app,unit]:
    assert target['info']['properties']['CFBundleDisplayName'].strip()
ext = unit['info']['properties']['NSExtension']
assert ext['NSExtensionPointIdentifier']=='com.apple.AudioUnit-UI'
assert '@interface '+ext['NSExtensionPrincipalClass']+' ' in (root/'Unit.mm').read_text()
component = ext['NSExtensionAttributes']['AudioComponents'][0]
desktop = plistlib.loads((root.parent/'AudioUnit.plist').read_bytes())['AudioComponents'][0]
for key in ['type','subtype','manufacturer','version']:
    assert component[key]==desktop[key]
assert component['type']=='aumu'
print('PASS Apple component metadata and target sources')
