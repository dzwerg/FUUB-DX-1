#include "core.hpp"
#include <iostream>
int main(){
    fuub::Synth s;
    for(auto mode:{fuub::Mode::Single,fuub::Mode::Dual,fuub::Mode::Split}){
        s.prepare(48000);
        s.mode=mode;
        int n=mode==fuub::Mode::Dual?16:32;
        for(int i=0;i<n;++i) s.on(i,50+i,1);
        if(s.paths()!=32) return 1;
        s.on(66,66,1);
        s.sustain(true);
        for(int i=0;i<n;++i) s.off(i);
        for(int i=0;i<24000;i++) s.tick();
        if(s.paths()!=32) return 2;
        s.sustain(false);
        for(int i=0;i<24000;i++) s.tick();
        if(s.paths()!=32/n) return 3;
        s.pressure(66,1);
        s.bend(2);
        double energy=0;
        for(int i=0;i<256;i++) energy+=std::abs(s.tick());
        if(!(energy>0)) return 4;
        s.off(66);
        for(int i=0;i<24000;i++) s.tick();
        if(s.paths()!=0) return 5;
    }
    fuub::Synth split,dual;
    split.mode=fuub::Mode::Split;
    split.on(1,66,1);
    dual.blend=1;
    dual.on(1,66,1);
    for(int i=0;i<2048;i++){
        double x=std::atanh(split.tick()/.45), y=std::atanh(dual.tick()/.45);
        if(std::abs(2*x-y)>1e-6) return 6;
    }
    std::cout<<"PASS native modes, split boundary, sustain, stealing and release\n";
}
