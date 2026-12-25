#include "processor.hpp"
BEGIN_FACTORY_DEF("FUUB","https://github.com/dzwerg/FUUB-DX-1","")
DEF_CLASS2(INLINE_UID(0x756917C0,0xF57E4605,0x9CC9D1BF,0xB49E73DF),
    PClassInfo::kManyInstances,kVstAudioEffectClass,"FUUB DX-1",0,
    "Instrument|Synth","0.3.0",kVstVersionString,Plugin::make)
END_FACTORY
