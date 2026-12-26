#ifdef NDEBUG
#undef NDEBUG
#endif
#include "mpc/src/Block.hpp"
#include <cassert>
#include <chrono>
#include <cstdio>
#include <type_traits>
using namespace fuub;
using Audio=std::vector<float>;

template<class Engine>
void play(Synth& patch,Engine& e,Audio& out,int n,int scenario){
    e.prepare(48000);
    if(scenario){
        for(auto& p:patch.parts){
            p.highPass=60;
            p.steep=true;
            p.amount=2;
            p.depth=1;
            p.rate=5;
            p.resonance=.8;
            for(auto& op:p.op) op.release=1.5;
        }
        patch.fx.set(.4,.3);
    }
    for(int i=0;i<n;++i) e.on(i,40+i,.85);
    assert(e.paths()==16);
    for(int pos=0;pos<int(out.size());){
        if(pos==12032) e.bend(.25);
        if(pos==16000) e.pressure(2,1);
        if(pos==24000){
            e.sustain(true);
            for(int i=0;i<n;++i) e.off(i);
        }
        if(pos==25280) e.sustain(false);
        int count=std::min(64,int(out.size())-pos);
        if constexpr(std::is_same_v<Engine,Synth>)
            for(int j=0;j<count;++j) out[pos+j]=e.tick();
        else e.process(out.data()+pos,count);
        pos+=count;
    }
}
template<int S>
void bench(int n,int scenario,Audio& ref){
    Audio out(ref.size());
    double times[5];
    for(double& ms:times){
        Synth p;
        p.mode=n==16?Mode::Single:Mode::Dual;
        mpc_audio::Renderer<S> engine(p);
        auto start=std::chrono::steady_clock::now();
        if constexpr(S==0) play(p,p,out,n,scenario);
        else play(p,engine,out,n,scenario);
        ms=std::chrono::duration<double,std::milli>(std::chrono::steady_clock::now()-start).count();
        if constexpr(S>=2) assert(!engine.paths());
    }
    if(!S) ref=out;
    double peak=0,energy=0,err=0;
    for(size_t i=0;i<out.size();++i){
        double d=double(out[i])-ref[i];
        err+=d*d;
        peak=std::max(peak,std::abs(d));
        energy+=double(ref[i])*ref[i];
    }
    assert(energy>0&&err<1e-10*energy);
    std::sort(times,times+5);
    printf("%d %d %d %.3f %.3g %.3g\n",scenario,n,S,times[2],peak,std::sqrt(err/out.size()));
}
int main(){
    for(int scenario:{0,1}) for(int n:{16,8}){
        Audio ref(48000);
        bench<0>(n,scenario,ref);
#ifndef PROFILE_BASE
        bench<1>(n,scenario,ref);
        bench<2>(n,scenario,ref);
        bench<3>(n,scenario,ref);
        bench<4>(n,scenario,ref);
        bench<5>(n,scenario,ref);
        bench<6>(n,scenario,ref);
        bench<7>(n,scenario,ref);
        bench<8>(n,scenario,ref);
#endif
    }
}
