#pragma once
#include "core.hpp"
#include <functional>
#include <string>

namespace fuub {
// Stable, one-based host IDs. Append new controls after the existing set.
struct Control {
    std::string name;
    double min,max,initial;
    int steps;
    std::function<void(double)> assign;
    double normalized(double plain) const { return (plain-min)/(max-min); }
    double plain(double v) const {
        return min+(steps?std::round(v*steps):v*(max-min));
    }
};

class Controls {
    double chorus{},room{},bypass{};
    void effects(){ synth.fx.set(bypass?0:chorus,bypass?0:room); }
public:
    static constexpr int count=6+2*(18+6*8);
    Synth synth;
    std::array<Control,count> params;
    Controls(const Controls&)=delete;
    Controls& operator=(const Controls&)=delete;
    Controls(){
        // Bind once before processing. Neither names nor callbacks are built
        // or replaced on the audio thread.
        int n=0;
        auto add=[&](std::string name,double lo,double hi,double value,int steps,auto set){
            params.at(n++)={name,lo,hi,value,steps,set};
        };
        auto bind=[&](std::string name,double& x,double lo,double hi){
            add(name,lo,hi,x,0,[&x](double v){ x=v; });
        };
        auto flag=[&](std::string name,bool& x){
            add(name,0,1,x,1,[&x](double v){ x=v!=0; });
        };
        auto envelope=[&](const std::string& name,auto& e){
            bind(name+" attack s",e.attack,0,60);
            bind(name+" decay s",e.decay,0,60);
            bind(name+" sustain",e.sustain,0,1);
            bind(name+" release s",e.release,0,60);
        };
        bind("Blend",synth.blend,0,1);
        add("Mode",0,2,1,2,[this](double v){ synth.mode=static_cast<Mode>(int(v)); });
        add("Split",0,127,66,127,[this](double v){ synth.split=int(v); });
        add("Chorus",0,1,0,0,[this](double v){ chorus=v; effects(); });
        add("Reverb",0,1,0,0,[this](double v){ room=v; effects(); });
        add("FX bypass",0,1,0,1,[this](double v){ bypass=v; effects(); });
        for(int i=0;i<2;++i){
            auto& p=synth.parts[i];
            const std::string part=i?"B ":"A ";
            add(part+"algorithm",1,32,p.algorithm+1,31,[&p](double v){ p.algorithm=int(v)-1; });
            bind(part+"feedback",p.feedback,0,1);
            bind(part+"high-pass Hz",p.highPass,0,20000);
            bind(part+"low-pass Hz",p.lowPass,0,20000);
            flag(part+"24 dB low-pass",p.steep);
            bind(part+"resonance",p.resonance,0,1);
            flag(part+"Vintage",p.vintage);
            bind(part+"filter envelope oct",p.depth,-8,8);
            bind(part+"LFO Hz",p.rate,0,40);
            bind(part+"LFO oct",p.amount,0,8);
            envelope(part+"VCA",p.amp);
            envelope(part+"filter",p.contour);
            for(int j=0;j<6;++j){
                auto& op=p.op[j];
                const auto name=part+"OP"+std::to_string(j+1);
                flag(name+" fixed",op.fixed);
                bind(name+" ratio",op.frequency,.001,64);
                bind(name+" Hz",op.hz,.001,20000);
                bind(name+" level",op.level,0,1);
                envelope(name,op);
            }
        }
    }
    void apply(int index,double normalized){
        auto& p=params[index];
        p.assign(p.plain(normalized));
    }
};
}
