#pragma once
#include <algorithm>
#include <cmath>

namespace fuub {
constexpr double tau=6.283185307179586;
struct Routing { int input[6], carriers, count, from, to; };
struct Operator {
    double frequency,level,attack,decay,sustain,release;
    bool fixed=false;
    double hz=440;
};
struct Envelope { double attack=0,decay=0,sustain=1,release=0; };
struct Patch {
    int algorithm;
    double feedback;
    Operator op[6];
    double highPass=0,lowPass=9000,resonance=0,depth=0,rate=1,amount=0;
    bool steep=false,vintage=false;
    Envelope amp{0,0,1,.4},contour{};
};
#include "generated.inc"

// Convert to integral sample positions once, including zero-length stages.
struct Curve {
    double a,d,s,r;
    template<class T> void prepare(const T& env,double sr){
        a=std::round(env.attack*sr);
        d=std::round(env.decay*sr);
        s=env.sustain;
        r=std::round(env.release*sr);
    }
    double at(double age,double off) const {
        const double t=off<0?age:off;
        if(off>=0 && age-off>=r) return 0;
        const double held=t<a?t/a:t<a+d?1+(s-1)*(t-a)/d:s;
        return off<0?held:held*(1-(age-off)/r);
    }
};

struct Stage {
    double s1{},s2{};
    double process(double x,double g,double k,bool high=false){
        const double band=(s1+g*(x-s2))/(1+g*(g+k));
        const double low=s2+g*band;
        s1=2*band-s1;
        s2=2*low-s2;
        return high?x-k*band-low:low;
    }
};

struct Layer {
    Patch patch{};
    Curve ops[6]{},amp{},contour{};
    Stage hp,lp,extra;
    double phase[6]{},value[6]{},step[6]{},tail{},h{},l{},speed{},sr{};
    double tune(double hz) const {
        return std::tan(tau*.5*std::min(.45,hz/sr));
    }
    void prepare(const Patch& p,double hz,double rate){
        patch=p;
        sr=rate;
        for(int i=0;i<6;++i){
            const auto& op=p.op[i];
            step[i]=tau*(op.fixed?op.hz:op.frequency*hz)/sr;
            ops[i].prepare(op,sr);
            tail=std::max(tail,ops[i].r);
        }
        amp.prepare(p.amp,sr);
        contour.prepare(p.contour,sr);
        h=tune(p.highPass);
        l=tune(p.lowPass);
        speed=tau*p.rate/sr;
    }
    double render(double bend,double age,double off){
        if(off>=0 && age-off>=tail) return 0;
        const auto& r=routes[patch.algorithm];
        double feedback=value[r.from]*patch.feedback;
        for(int i=5;i>=0;--i){
            const auto& op=patch.op[i];
            double mod=i==r.to?feedback:0;
            for(int j=5;j>i;--j) if(r.input[i]&(1<<j)) mod+=value[j];
            value[i]=op.level*ops[i].at(age,off)*std::sin(phase[i]+tau*mod);
            phase[i]+=step[i]*(op.fixed?1:bend);
            if(phase[i]>=tau) phase[i]=phase[i]<2*tau?phase[i]-tau:std::fmod(phase[i],tau);
        }
        double sum=0;
        for(int i=0;i<6;++i) if(r.carriers&(1<<i)) sum+=value[i];
        double x=float(sum/r.count);
        if(patch.vintage) x=std::floor(x*2047+.5)/2047;
        constexpr double k=1.4142135623730951;
        if(h) x=hp.process(x,h,k,true);
        if(l){
            double g=l;
            if(patch.depth||patch.amount){
                const double octaves=patch.depth*contour.at(age,off)+patch.amount*std::sin(speed*age);
                g=tune(patch.lowPass*std::exp2(std::clamp(octaves,-12.,12.)));
            }
            x=lp.process(x,g,k*(1-.9*patch.resonance));
            if(patch.steep) x=extra.process(x,g,k);
        }
        return float(x*amp.at(age,off));
    }
};
}
