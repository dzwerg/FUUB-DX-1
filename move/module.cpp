// Schwung ABI adapter. All synthesis, MIDI and dice code is shared.
#define _Static_assert static_assert
#include "plugin_api_v1.h"
#undef _Static_assert
#include "../native/ios/Render.hpp"
#include "../native/random.hpp"
#include "metadata.hpp"
#include "../native/factory.hpp"
#include <charconv>
#include <chrono>
#include <cstring>

namespace {
using namespace fuub;
using State=std::array<float,Controls::count>;
struct Slot {
    Render audio;
    bool used=false;
    int selected=0;
    State user{};
    uint32_t seed=uint32_t(std::chrono::steady_clock::now().time_since_epoch().count());
    State history[64];
    unsigned cursor=0,depth=0;

    Slot(){audio.synth.prepare(MOVE_SAMPLE_RATE);}
    State snapshot() const {
        State v;
        for(size_t i=0;i<v.size();++i)v[i]=audio.values[i].load();
        return v;
    }
    void apply(const State& v){
        for(size_t i=0;i<v.size();++i)audio.parameter(i+1,v[i],true);
    }
    void randomize(Dice die){
        auto& before=history[cursor];
        before=snapshot();
        cursor=(cursor+1)%64;
        if(depth<64)++depth;
        PlainPatch values;
        std::copy(before.begin(),before.end(),values.begin());
        roll(values,die,0,0,seed);
        for(size_t i=0;i<values.size();++i)
            if(values[i]!=before[i])audio.parameter(i+1,float(values[i]),true);
    }
};

// Load-time storage for four Move slots. Instance callbacks never allocate.
Slot slots[4];
void* create(const char*,const char*){
    for(auto& slot:slots)if(!slot.used){
        slot.used=true;
        slot.selected=0;
        slot.cursor=slot.depth=0;
        slot.audio.synth.panic();
        for(int i=0;i<Controls::count;i++)
            slot.audio.parameter(i+1,float(slot.audio.controls.params[i].initial),true);
        return &slot;
    }
    return nullptr;
}
void destroy(void* ptr){if(ptr)static_cast<Slot*>(ptr)->used=false;}
void midi(void* ptr,const uint8_t* bytes,int len,int){
    if(ptr&&len>=3)static_cast<Slot*>(ptr)->audio.midi(bytes,len);
}
void render(void* ptr,int16_t* out,int frames){
    auto& synth=static_cast<Slot*>(ptr)->audio.synth;
    for(int i=0;i<frames;++i){
        const auto sample=int16_t(synth.tick()*32767);
        out[2*i]=out[2*i+1]=sample;
    }
}

constexpr char prefix[]="{\"fuub1\":\"";
constexpr char digits[]="0123456789abcdef";
constexpr int start=sizeof(prefix)-1;
constexpr int length=start+Controls::count*8+2;
int get(void* ptr,const char* key,char* buf,int size){
    if(!ptr||!key||!buf||size<=0)return -1;
    if(!std::strcmp(key,"state")){
        if(size<=length)return -1;
        const auto values=static_cast<Slot*>(ptr)->snapshot();
        std::memcpy(buf,prefix,start);
        int n=start;
        for(float f:values){
            uint32_t bits;
            std::memcpy(&bits,&f,4);
            for(int j=28;j>=0;j-=4)buf[n++]=digits[(bits>>j)&15];
        }
        std::memcpy(buf+n,"\"}",3);
        return length;
    }
    if(!std::strcmp(key,"factory")){
        auto r=std::to_chars(buf,buf+size-1,static_cast<Slot*>(ptr)->selected);
        if(r.ec!=std::errc{})return -1;
        *r.ptr=0;
        return int(r.ptr-buf);
    }
    const char* text=nullptr;
    if(!std::strcmp(key,"chain_params"))text=params;
    if(!std::strcmp(key,"ui_hierarchy"))text=hierarchy;
    if(!std::strcmp(key,"everything")||!std::strcmp(key,"chaos")||!std::strcmp(key,"undo"))text="0";
    if(!text||int(std::strlen(text))>=size)return -1;
    std::strcpy(buf,text);
    return int(std::strlen(text));
}
void set(void* ptr,const char* key,const char* value){
    if(!ptr||!key||!value)return;
    auto& s=*static_cast<Slot*>(ptr);
    if(!std::strcmp(key,"state")){
        // Validate the entire self-contained snapshot before changing sound.
        if(std::strncmp(value,prefix,start)||strnlen(value,length+1)!=length||
           std::strcmp(value+length-2,"\"}"))return;
        State v;
        int n=start;
        for(size_t i=0;i<v.size();++i){
            uint32_t bits=0;
            for(int j=0;j<8;++j){
                const auto* d=std::strchr(digits,value[n++]);
                if(!d)return;
                bits=(bits<<4)|uint32_t(d-digits);
            }
            std::memcpy(&v[i],&bits,4);
            auto& p=s.audio.controls.params[i];
            if(!std::isfinite(v[i])||v[i]<float(p.min)||v[i]>float(p.max)||
               (p.steps&&v[i]!=std::round(v[i])))return;
        }
        s.selected=0;
        s.apply(v);
        s.depth=s.cursor=0;
    }else if(!std::strcmp(key,"factory")){
        int n=0;
        const char* end=value+std::strlen(value);
        auto r=std::from_chars(value,end,n);
        if(r.ec!=std::errc{}||r.ptr!=end||n<0||n>128)return;
        if(!s.selected)s.user=s.snapshot();
        State next=s.user;
        if(n)std::copy_n(factory[n-1].values,next.size(),next.begin());
        s.apply(next);
        s.selected=n;
        s.depth=s.cursor=0;
    }else if(!std::strcmp(key,"everything"))s.randomize(dice_everything);
    else if(!std::strcmp(key,"chaos"))s.randomize(dice_chaos);
    else if(!std::strcmp(key,"undo")&&s.depth){
        --s.depth;
        s.cursor=(s.cursor+63)%64;
        s.apply(s.history[s.cursor]);
    }
}
plugin_api_v2_t api{2,create,destroy,midi,set,get,nullptr,render};
}
extern "C" __attribute__((visibility("default")))
plugin_api_v2_t* move_plugin_init_v2(const host_api_v1_t* host){
    return host&&host->sample_rate==MOVE_SAMPLE_RATE?&api:nullptr;
}
