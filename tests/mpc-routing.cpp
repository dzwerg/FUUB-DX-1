#ifdef NDEBUG
#undef NDEBUG
#endif
#include "mpc/src/Block.hpp"
#include <cassert>
#include <cstdio>
using namespace fuub;
int main(){
    double peak=0,error=0,energy=0;
    for(int a=0;a<32;++a) for(int rate:{44100,48000,96000}){
        Synth p;
        mpc_audio::Renderer<8> fast(p);
        p.prepare(rate);
        fast.prepare(rate);
        p.mode=Mode(a%3);
        for(auto& q:p.parts){
            q.algorithm=a;
            q.feedback=1;
            q.amp={0,.013,.73,.02};
            q.highPass=300;
            q.depth=-4;
            q.amount=6;
            q.resonance=1;
            q.steep=true;
            q.vintage=rate==96000;
            q.contour={.03,.04,.5,.005};
            for(int i=0;i<6;++i){
                auto& op=q.op[i];
                op.level=.96;
                op.fixed=i==1;
                op.hz=17777;
                op.frequency=i==4?64:1.75+i;
                op.attack=i*.0004;
                op.decay=i*.0021;
                op.release=.004*i;
            }
        }
        auto both=[&](auto fn){fn(p); fn(fast);};
        both([](auto& e){e.on(1,76,.8);e.on(2,40,.5);});
        for(int b=0;b<180;++b){
            if(b==10) both([](auto& e){e.bend(2);e.pressure(2,.8);});
            if(b==20) both([](auto& e){e.sustain(true);e.off(2);});
            if(b==30){
                p.parts[0].rate=40;
                both([](auto& e){e.on(1,93,.7);});
            }
            if(b==60) both([](auto& e){e.sustain(false);e.off(1);});
            if(b==80) both([](auto& e){e.off(1);});
            float buffer[64];
            int count=1+(b*17)%64;
            fast.process(buffer,count);
            for(int j=0;j<count;++j){
                const double x=p.tick(),d=x-buffer[j];
                assert(std::isfinite(d));
                peak=std::max(peak,std::abs(d));
                error+=d*d;
                energy+=x*x;
            }
        }
        assert(!p.paths()&&!fast.paths());
        both([](auto& e){for(int i=0;i<40;++i) e.on(i,60,1);assert(e.paths()==32);e.panic();assert(!e.paths());});
    }
    printf("96 routing cases, peak %.9g, relative RMS %.9g\n",peak,std::sqrt(error/energy));
    assert(error<energy*1e-6&&peak<.0001);
}
