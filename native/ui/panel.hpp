#pragma once
#include "canvas.hpp"
#include "../controls.hpp"
#include "../random.hpp"
#include <chrono>
#include <deque>
#include <bitset>
#include <cstdio>
namespace fuub::ui {
struct Bindings {
    const std::array<Control,Controls::count>& params;
    std::function<double(int)> read;
    std::function<void(int,double)> change;
    std::function<void(int,bool)> gesture;
    std::function<void(int,bool)> note;
    std::function<void()> panic;
    std::function<bool(int,bool,std::array<double,Controls::count>&)> memory{};
    std::function<void(int)> arm{},unmap{};
    std::function<int(int)> learnStatus{};
};
struct Panel:Canvas {
    Bindings io;
    struct Hit {int x,y,w,h;std::function<void(int,int)> action;};
    std::vector<Hit> hits;
    int part=0,op=0,env=0,drag=-1,ox=0,oy=0,key=-1;
    double initial=0;
    Color accent=ice;
    struct Edit {
        PlainPatch prev{};
        std::bitset<Controls::count> fields;
    };
    std::deque<Edit> history;
    uint32_t seed=uint32_t(std::chrono::steady_clock::now().time_since_epoch().count());
    bool browsing=false;
    void die(int x,int y,int w,int h,Dice scope,const char* label="");
    void gallery();
    int slot=1,target=0;
    bool confirm=false,midiPage=false;
    std::string message;
    int sound=-1;
    void factorySelect(int id);
    void presets();
    std::function<void(int,int)> move;
    explicit Panel(Bindings bindings):io(std::move(bindings)){ hits.reserve(92); }
    int base() const { return 6+66*part; }
    double get(int i) const {return io.params[i].plain(io.read(i));}
    static std::string number(double v){
        char b[32];std::snprintf(b,sizeof b,std::abs(v)>=100?"%.0f":"%.3f",v);
        std::string s=b;
        if(s.find('.')!=s.npos){
            while(s.back()=='0')s.pop_back();
            if(s.back()=='.')s.pop_back();
        }
        return s;
    }
    Edit& remember(){
        if(history.size()==64)history.pop_front();
        Edit& edit=history.emplace_back();
        for(int i=0;i<Controls::count;i++)edit.prev[i]=io.read(i);
        edit.fields.set();
        return edit;
    }
    void set(int i,double value){
        auto& p=io.params[i];
        double n=std::clamp(p.normalized(value),0.,1.);
        io.change(i,p.normalized(p.plain(n)));
    }
    void selectTarget(int i){
        if(io.arm&&i!=target)io.arm(0);
        target=i;
    }
    void step(int i,double value){
        selectTarget(i);remember(); io.gesture(i,true);set(i,value);io.gesture(i,false);
    }
    void down(int x,int y){
        up();
        if(x<747||x>=829||y<22||y>=64)confirm=false;
        message.clear();
        for(auto it=hits.rbegin();it!=hits.rend();++it)
            if(x>=it->x&&x<it->x+it->w&&y>=it->y&&y<it->y+it->h){
                ox=x;oy=y;auto action=it->action;action(x,y);break;
            }
    }
    static constexpr const char* letters="AWSEDFTGYHUJK";
    std::array<bool,128> held{};
    struct Finger { uintptr_t id=0; int pitch=-1; };
    std::array<Finger,16> fingers{};
    static int pianoPitch(int x,int y){
        if(y<567||y>=688||x<34||x>=1105)return -1;
        constexpr int whites[]={0,2,4,5,7,9,11};
        if(y<643&&x>=69){
            int i=(x-69)/51;
            if((x-69)%51<31&&i%7!=2&&i%7!=6)return 49+12*(i/7)+whites[i%7];
        }
        int i=(x-34)/51;
        return 48+12*(i/7)+whites[i%7];
    }
    bool touchKey(uintptr_t id,int x,int y,bool start=false){
        if(!id)return false;
        int pitch=pianoPitch(x,y);
        Finger* found=nullptr;
        for(auto& f:fingers)if(f.id==id){found=&f;break;}
        if(!found&&start&&pitch>=0){
            for(auto& f:fingers)if(!f.id){found=&f;f.id=id;break;}
        }
        if(!found)return false;
        int old=found->pitch;
        found->pitch=pitch;
        if(old>=0&&old!=pitch){
            bool other=false;
            for(auto& f:fingers)if(f.pitch==old)other=true;
            if(!other){held[old]=false;io.note(old,false);}
        }
        if(pitch>=0&&!held[pitch]){held[pitch]=true;io.note(pitch,true);}
        return true;
    }
    bool endTouch(uintptr_t id){
        if(!touchKey(id,-1,-1))return false;
        for(auto& f:fingers)if(f.id==id)f={};
        return true;
    }
    bool typing(int code,bool pressed){
        if(!io.memory||code<'A'||code>'Z')return false;
        auto at=std::strchr(letters,code);
        if(!at)return false;
        int pitch=60+int(at-letters);
        if(held[pitch]!=pressed){
            held[pitch]=pressed;
            if(key!=pitch)io.note(pitch,pressed);
        }
        return true;
    }
    void release(){
        up();
        fingers={};
        for(int i=48;i<=83;i++)if(held[i]){
            held[i]=false;io.note(i,false);
        }
    }
    void panic(){release();io.panic();}
    void up(){
        if(drag>=0) io.gesture(drag,false);
        if(key>=0&&!held[key]) io.note(key,false);
        key=drag=-1;move={};
    }
    void button(int x,int y,int w,int h,std::string label,Color on,std::function<void()> fn,int track=1){
        box(x,y,w,h,black);
        gradient(x+2,y+2,w-4,h-5,on?on:0x444c54,on?mix(on,black,.13):0x272d33);
        box(x+2,y+2,w-4,1,on?paper:0x606a74);
        text(x+w/2,y+(h-10)/2,label,10,on?dark:paper,true,track);
        hits.push_back({x,y,w,h,[fn](int,int){fn();}});
    }
    void begin(int id){
        selectTarget(id);remember();drag=id;initial=io.read(id);io.gesture(id,true);
    }
    void knob(int x,int y,int id,std::string label,int r=23){
        const auto& p=io.params[id];
        bool curve=p.max>=60&&p.steps==0;
        double v=curve?std::sqrt(io.read(id)):io.read(id);
        text(x,y-r-23,label,10,gray,true);
        for(int i=0;i<=30;i++){
            double a=2.36+4.71*i/30;
            dot(x+(r+6)*std::cos(a),y+(r+6)*std::sin(a),i%5==0?1.7:1.05,i<=30*v?accent:0x697179);
        }
        dot(x,y+3,r+2,black);
        dot(x,y,r,0x69737b);dot(x,y+1,r-1,0x161b20);
        for(int i=0;i<r-4;i++) dot(x,y,r-4-i,mix(0x32383e,0x454c52,double(i)/r));
        double a=2.36+4.71*v;
        line(x+8*cos(a),y+8*sin(a),x+(r-2)*cos(a),y+(r-2)*sin(a),paper,2.7);
        text(x,y+r+10,number(get(id)),10,accent,true);
        hits.push_back({x-r-12,y-r-20,2*r+24,2*r+41,[this,id,curve](int,int){
            begin(id);
            move=[this,id,curve](int u,int v){
                double k=std::clamp((curve?std::sqrt(initial):initial)+(oy-v+u-ox)/220.,0.,1.);
                io.change(id,curve?k*k:k);
            };
        }});
    }
    void fader(int x,int y,int w,int id,std::string name){
        text(x,y,name,10,gray);
        text(x+w-25,y,number(std::round(io.read(id)*100)),10,accent,true);
        box(x,y+24,w,6,black);box(x,y+25,int(w*io.read(id)),3,accent);
        int u=x+int((w-16)*io.read(id));
        gradient(u,y+15,16,24,0xd3dadb,0x78838a);box(u,y+25,16,3,black);
        hits.push_back({x,y+10,w,34,[this,x,w,id](int u,int v){
            begin(id);
            move=[this,x,w,id](int a,int){io.change(id,std::clamp(double(a-x-8)/(w-16),0.,1.));};
            move(u,v);
        }});
    }
    void routing();
    void envelope();
    void paint();
};
}
