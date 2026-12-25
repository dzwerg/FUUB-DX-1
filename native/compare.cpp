#ifdef _WIN32
#include <fcntl.h>
#include <io.h>
#endif
#include "core.hpp"
#include <cstdio>
int main(int argc,char**){
#ifdef _WIN32
    _setmode(_fileno(stdout),_O_BINARY);
#endif
    fuub::Synth s;
    if(argc>1){
        s.mode=fuub::Mode::Single;
        for(int sr:{44100,48000}) for(int algo=0;algo<32;++algo){
            s.prepare(sr);
            s.fx.set(.45,.6);
            auto& p=s.parts[0];
            p=fuub::defaults[0];
            p.algorithm=algo;
            p.op[2].fixed=true;
            p.op[2].frequency=330;
            p.op[0].attack=p.op[0].decay=p.op[0].release=0;
            p.highPass=130;
            p.lowPass=1900;
            p.resonance=.71;
            p.steep=algo%2!=0;
            p.vintage=algo%3==0;
            p.depth=1.5;
            p.rate=5;
            p.amount=.4;
            p.amp={.009,.01,.8,.025};
            p.contour={.013,.02,.4,.03};
            s.on(1,69,101./127);
            p.feedback=.9; // snapshot must isolate a held note
            for(int i=0;i<8192;++i){
                if(i==640) s.bend(2);
                if(i==1000) s.pressure(1,70./127);
                if(i==2400) s.off(1);
                if(i==7800) s.panic();
                float x=s.tick();
                if(std::fwrite(&x,sizeof x,1,stdout)!=1) return 1;
            }
        }
        return 0;
    }
    for(int rate:{44100,48000,96000}){
        s.prepare(rate);
        s.blend=.5;
        s.on(1,60,1);
        for(int i=0;i<rate;++i){
            if(i==rate/4) s.blend=.8;
            if(i==rate/2) s.off(1);
            float x=s.tick();
            if(std::fwrite(&x,sizeof x,1,stdout)!=1) return 1;
        }
    }
}
