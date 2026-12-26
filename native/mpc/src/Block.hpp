#pragma once
#include "core.hpp"
#include <utility>

namespace fuub::mpc_audio {
constexpr int block=64;

// Initialise outside process(). Never approximate a recursive FM path.
struct Sines {
    static constexpr int size=2048;
    double table[size];
    Sines(){
        for(int i=0;i<size;++i) table[i]=std::sin(i*(tau/size));
    }
    double operator()(double angle) const {
        // Phase plus at most six unit modulators. Truncate toward zero.
        const int i=int(angle*(size/tau));
        const double d=angle-i*(tau/size), square=d*d;
        return table[i&(size-1)]*(1-.5*square)
            +table[(i+size/4)&(size-1)]*d*(1-square/6);
    }
};
inline const Sines sine;

// Stage is a compile-time cut point for differential benchmarks.
template<int StageId> class Renderer {
    Synth& source;
    struct Work {
        double gain[6][block], pitch[6], signal[block];
    } work;

    // Per-block memoization only. Each voice retains its own filter history.
    struct Sweep {
        const Layer* key{};
        double age{},release{},g[block];
        int length{};
        const double* coefficients(const Layer& v,double t,double off,int count){
            const auto& p=v.patch;
            if(key&&age==t&&release==off&&length>=count&&key->speed==v.speed
               &&key->patch.lowPass==p.lowPass&&key->patch.depth==p.depth
               &&key->patch.amount==p.amount&&key->contour.a==v.contour.a
               &&key->contour.d==v.contour.d&&key->contour.s==v.contour.s
               &&key->contour.r==v.contour.r) return g;
            key=&v;
            age=t;
            release=off;
            length=count;
            for(int j=0;j<count;++j){
                const double oct=p.depth*v.contour.at(t+j,off)+p.amount*std::sin(v.speed*(t+j));
                g[j]=v.tune(p.lowPass*std::exp2(std::clamp(oct,-12.,12.)));
            }
            return g;
        }
    } sweep[2];

    static void envelope(double* out,const Curve& e,double level,double t,double off,int count,bool exact=false){
        if(StageId>=8&&!exact){
            if(off>=0){
                const double start=level*e.at(off,-1);
                const double inv=e.r?1/e.r:0;
                const int end=int(std::clamp(e.r-(t-off),0.,double(count)));
                for(int j=0;j<end;++j) out[j]=start*(1-(t+j-off)*inv);
                std::fill(out+end,out+count,0.);
                return;
            }
            int j=0;
            if(t<e.a){
                const double slope=level/e.a;
                for(;j<count&&t+j<e.a;++j) out[j]=(t+j)*slope;
            }
            if(j<count&&t+j<e.a+e.d){
                const double slope=(e.s-1)/e.d;
                for(;j<count&&t+j<e.a+e.d;++j) out[j]=level*(1+slope*(t+j-e.a));
            }
            std::fill(out+j,out+count,level*e.s);
            return;
        }
        if(off>=0){
            const double start=e.at(off,-1);
            for(int j=0;j<count;++j){
                const double elapsed=t+j-off;
                out[j]=elapsed>=e.r?0:level*(start*(1-elapsed/e.r));
            }
            return;
        }
        int j=0;
        for(;j<count&&t+j<e.a;++j) out[j]=level*((t+j)/e.a);
        for(;j<count&&t+j<e.a+e.d;++j) out[j]=level*(1+(e.s-1)*(t+j-e.a)/e.d);
        std::fill(out+j,out+count,level*e.s);
    }

    template<int Algorithm,int i>
    static inline __attribute__((always_inline)) void op(Layer& v,Work& w,int j,double feedback){
        const auto& r=routes[Algorithm<0?v.patch.algorithm:Algorithm];
        double mod=i==r.to?feedback:0;
        if constexpr(i<5) if(r.input[i]&32) mod+=v.value[5];
        if constexpr(i<4) if(r.input[i]&16) mod+=v.value[4];
        if constexpr(i<3) if(r.input[i]&8) mod+=v.value[3];
        if constexpr(i<2) if(r.input[i]&4) mod+=v.value[2];
        if constexpr(i<1) if(r.input[i]&2) mod+=v.value[1];
        const double angle=v.phase[i]+tau*mod;
        const bool recursive=i>=r.from&&i<=r.to;
        v.value[i]=w.gain[i][j]*((StageId>=5&&!recursive)?sine(angle):std::sin(angle));
        v.phase[i]+=v.step[i]*w.pitch[i];
        if(v.phase[i]>=tau)
            v.phase[i]=v.phase[i]<2*tau?v.phase[i]-tau:std::fmod(v.phase[i],tau);
        if constexpr(i>0) op<Algorithm,i-1>(v,w,j,feedback);
    }

    template<int Algorithm>
    static void operators(Layer& v,Work& w,int count){
        const Routing& r=routes[Algorithm<0?v.patch.algorithm:Algorithm];
        for(int j=0;j<count;++j){
            op<Algorithm,5>(v,w,j,v.value[r.from]*v.patch.feedback);
            double sum=0;
            for(int i=0;i<6;++i) if(r.carriers&(1<<i)) sum+=v.value[i];
            w.signal[j]=float(sum/r.count);
        }
    }
    template<size_t... I>
    static void dispatch(Layer& v,Work& w,int count,std::index_sequence<I...>){
        static constexpr void (*kernels[])(Layer&,Work&,int)={operators<I>...};
        kernels[v.patch.algorithm](v,w,count);
    }

    void render(int part,Layer& v,float* out,int count,double t,double off,double gain){
        if(off>=0){
            const double end=StageId>=2?std::min(v.tail,v.amp.r):v.tail;
            if(t-off>=end) return;
            count=int(std::min(double(count),end-(t-off)));
        }
        if constexpr(StageId<3){
            for(int j=0;j<count;++j) out[j]=float(out[j]+gain*v.render(bendRatio,t+j,off));
            return;
        }
        const Patch& p=v.patch;
        for(int i=0;i<6;++i){
            const auto& route=routes[p.algorithm];
            envelope(work.gain[i],v.ops[i],p.op[i].level,t,off,count,i>=route.from&&i<=route.to);
            work.pitch[i]=(p.op[i].fixed?1:bendRatio);
        }
        if constexpr(StageId>=4) dispatch(v,work,count,std::make_index_sequence<32>{});
        else operators<-1>(v,work,count);

        envelope(work.gain[0],v.amp,1,t,off,count);
        constexpr double k=1.4142135623730951;
        const double damping=k*(1-.9*p.resonance);
        const double hi=1/(1+v.h*(v.h+k));
        const double lo=1/(1+v.l*(v.l+damping));
        const double extra=1/(1+v.l*(v.l+k));
        auto filter=[](Stage& f,double x,double g,double k,double inv,bool high){
            if(StageId<6) return f.process(x,g,k,high);
            const double band=(f.s1+g*(x-f.s2))*inv;
            const double low=f.s2+g*band;
            f.s1=2*band-f.s1;
            f.s2=2*low-f.s2;
            return high?x-k*band-low:low;
        };
        const double* coeff=StageId>=7&&v.l&&(p.depth||p.amount)
            ?sweep[part].coefficients(v,t,off,count):nullptr;
        for(int j=0;j<count;++j){
            double x=work.signal[j];
            if(p.vintage) x=std::floor(x*2047+.5)/2047;
            if(v.h) x=filter(v.hp,x,v.h,k,hi,true);
            if(v.l){
                if(p.depth||p.amount){
                    double g;
                    if constexpr(StageId>=7) g=coeff[j];
                    else{
                        const double oct=p.depth*v.contour.at(t+j,off)+p.amount*std::sin(v.speed*(t+j));
                        g=v.tune(p.lowPass*std::exp2(std::clamp(oct,-12.,12.)));
                    }
                    x=v.lp.process(x,g,damping);
                    if(p.steep) x=v.extra.process(x,g,k);
                }else{
                    x=filter(v.lp,x,v.l,damping,lo,false);
                    if(p.steep) x=filter(v.extra,x,v.l,k,extra,false);
                }
            }
            out[j]=float(out[j]+gain*float(x*work.gain[0][j]));
        }
    }

    // Mirror core.hpp allocation order, with shared Note/Layer and patch snapshots.
    std::array<Note,32> notes{};
    uint64_t serial{};
    int used{};
    bool pedal{};
    double bendRatio=1, sr=48000;
    void remove(Note& n){
        used-=n.paths();
        n.serial=0;
    }
public:
    explicit Renderer(Synth& synth):source(synth){}
    int paths() const { return used; }
    void panic(){
        for(auto& n:notes) n.serial=0;
        source.fx.panic();
        used=0;
        pedal=false;
        bendRatio=1;
    }
    void prepare(double rate){
        panic();
        sr=rate;
        source.fx.prepare(sr);
    }
    void on(int id,int pitch,double velocity){
        const int mask=source.mode==Mode::Dual?3:source.mode==Mode::Split&&pitch>=source.split?2:1;
        const int needed=mask==3?2:1;
        while(used+needed>32){
            Note* oldest=nullptr;
            for(auto& n:notes) if(n.serial&&(!oldest||n.serial<oldest->serial)) oldest=&n;
            remove(*oldest);
        }
        auto it=std::find_if(notes.begin(),notes.end(),[](auto& n){return !n.serial;});
        *it=Note{};
        it->serial=++serial;
        it->mask=mask;
        it->held=true;
        it->id=id;
        it->velocity=std::clamp(velocity,0.,1.);
        const double hz=440*std::exp2((pitch-69)/12.);
        for(int i=0;i<2;++i) if(mask&(1<<i)){
            it->layer[i].prepare(source.parts[i],hz,sr);
            it->tail=std::max(it->tail,StageId>=2?std::min(it->layer[i].tail,it->layer[i].amp.r):it->layer[i].tail);
        }
        used+=needed;
    }
    void off(int id){
        Note* first=nullptr;
        for(auto& n:notes)
            if(n.serial&&n.id==id&&n.held&&(!first||n.serial<first->serial)) first=&n;
        if(!first) return;
        first->held=false;
        if(!pedal) first->off=double(first->samples);
    }
    void pressure(int id,double value){
        for(auto& n:notes) if(n.serial&&n.id==id) n.pressure=std::clamp(value,0.,1.);
    }
    void sustain(bool down){
        pedal=down;
        if(!down) for(auto& n:notes)
            if(n.serial&&!n.held&&n.off<0) n.off=double(n.samples);
    }
    void bend(double semitones){bendRatio=std::exp2(std::clamp(semitones,-24.,24.)/12);}
    // Caller splits at MIDI events and at block samples.
    void process(float* out,int count){
        sweep[0].key=sweep[1].key=nullptr;
        std::fill_n(out,count,0.f);
        for(auto& n:notes) if(n.serial){
            const double t=double(n.samples);
            const double gain=n.velocity*(.75+.25*n.pressure)/32;
            for(int i=0;i<2;++i) if(n.mask&(1<<i)){
                const double weight=n.mask==3?2*(i?source.blend:1-source.blend):1;
                render(i,n.layer[i],out,count,t,n.off,gain*weight);
            }
            n.samples+=count;
            if(n.off>=0&&double(n.samples)-n.off>n.tail) remove(n);
        }
        for(int j=0;j<count;++j) out[j]=float(.45*std::tanh(3.*source.fx.process(out[j])));
    }
};
}
