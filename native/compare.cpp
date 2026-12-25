#include "core.hpp"
#include <cstdio>
int main(){
    fuub::Synth s;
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
