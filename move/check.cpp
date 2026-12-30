#define _Static_assert static_assert
#include "plugin_api_v1.h"
#undef _Static_assert
#include <cassert>
#include <cstdio>
#include <cstring>
#include <dlfcn.h>
#include <string>

int main(int argc,char** argv){
    assert(argc==2);
    void* lib=dlopen(argv[1],RTLD_NOW|RTLD_LOCAL);
    if(!lib){std::puts(dlerror());return 1;}
    auto init=reinterpret_cast<move_plugin_init_v2_fn>(dlsym(lib,MOVE_PLUGIN_INIT_V2_SYMBOL));
    assert(init);
    host_api_v1_t host{};
    host.api_version=1;
    host.sample_rate=MOVE_SAMPLE_RATE;
    host.frames_per_block=128;
    auto* api=init(&host);
    assert(api&&api->api_version==2);
    void* a=api->create_instance(".","{}");
    void* b=api->create_instance(".","{}");
    assert(a&&b&&a!=b);
    auto read=[&](void* slot,const char* key){
        char buffer[4096];
        int n=api->get_param(slot,key,buffer,sizeof buffer);
        assert(n>0&&n==int(std::strlen(buffer)));
        return std::string(buffer);
    };
    auto initial=read(a,"state");
    for(int i=1;i<=128;++i){
        auto n=std::to_string(i);
        api->set_param(a,"factory",n.c_str());
        assert(read(a,"factory")==n&&read(a,"state")!=initial);
    }
    api->set_param(a,"factory","0");
    assert(read(a,"state")==initial);
    for(auto key:{"chain_params","ui_hierarchy"})assert(read(a,key).find("chaos")!=std::string::npos);
    for(auto key:{"everything","chaos"}){
        api->set_param(a,key,"1");
        auto state=read(a,"state");
        assert(state!=initial&&read(b,"state")==initial);
        api->set_param(b,"state",state.c_str());
        assert(read(b,"state")==state);
        api->set_param(b,"state","{}");
        assert(read(b,"state")==state);
        uint8_t note[]={144,60,127},panic[]={176,123,0};
        api->on_midi(a,note,3,0);
        api->on_midi(b,note,3,0);
        int16_t x[256],y[256];
        bool signal=false;
        for(int i=0;i<200;++i){
            api->render_block(a,x,128);
            api->render_block(b,y,128);
            assert(!std::memcmp(x,y,sizeof x));
            for(int j=0;j<256;j+=2){
                assert(x[j]==x[j+1]);
                if(x[j])signal=true;
            }
        }
        if(!std::strcmp(key,"everything"))assert(signal);
        for(auto p:{a,b}){
            api->on_midi(p,panic,3,0);
            api->render_block(p,x,128);
            for(auto v:x)assert(v==0);
        }
        api->set_param(a,"undo","1");
        api->set_param(b,"state",initial.c_str());
        assert(read(a,"state")==initial);
    }
    api->destroy_instance(a);
    api->destroy_instance(b);
    dlclose(lib);
    std::puts("PASS Schwung v2 load, two slots, dual dice, MIDI, stereo, recall, Undo and Panic");
}
