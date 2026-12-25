#include "core.hpp"
#define MA_NO_DECODING
#define MA_NO_ENCODING
#define MA_NO_ENGINE
#define MA_NO_RESOURCE_MANAGER
#define MA_NO_NODE_GRAPH
#define MINIAUDIO_IMPLEMENTATION
#include <miniaudio.h>
#include <atomic>
#include <iostream>
#include <sstream>
#include <thread>
#include <chrono>

struct Command { char action; int key; };
struct Player {
    fuub::Synth synth;
    std::array<Command,128> queue{};
    std::atomic<unsigned> head{},tail{},audible{},frames{};
    void push(Command c){
        const unsigned next=(head+1)%queue.size();
        while(next==tail) std::this_thread::sleep_for(std::chrono::milliseconds(1));
        queue[head]=c;
        head=next;
    }
    void render(float* out,unsigned count){
        while(tail!=head){
            auto c=queue[tail];
            tail=(tail+1)%queue.size();
            switch(c.action){
                case '+': synth.on(c.key,c.key,1); break;
                case '-': synth.off(c.key); break;
                case 'b': synth.blend=c.key/100.; break;
                case 'm': if(c.key<=2) synth.mode=static_cast<fuub::Mode>(c.key); break;
                case 's': synth.split=c.key; break;
                case 'p': synth.sustain(c.key!=0); break;
                case '!': synth.panic(); break;
            }
        }
        bool sound=false;
        for(unsigned i=0;i<count;++i){
            float sample=synth.tick();
            out[2*i]=out[2*i+1]=sample;
            sound|=std::abs(sample)>1e-5f;
        }
        if(sound) ++audible;
        frames+=count;
    }
};
static void callback(ma_device* device,void* out,const void*,ma_uint32 n){
    static_cast<Player*>(device->pUserData)->render(static_cast<float*>(out),n);
}
int main(int argc,char** argv){
    bool test=argc==2&&std::string(argv[1])=="--self-test";
    Player player;
    ma_device_config cfg=ma_device_config_init(ma_device_type_playback);
    cfg.playback.format=ma_format_f32;
    cfg.playback.channels=2;
    cfg.dataCallback=callback;
    cfg.pUserData=&player;
    ma_context context;
    ma_backend backend=ma_backend_null;
    if(ma_context_init(test?&backend:nullptr,test?1:0,nullptr,&context)!=MA_SUCCESS) return 1;
    ma_device device;
    if(ma_device_init(&context,&cfg,&device)!=MA_SUCCESS){
        ma_context_uninit(&context);
        return 2;
    }
    player.synth.prepare(device.sampleRate);
    int status=0;
    if(ma_device_start(&device)!=MA_SUCCESS) status=3;
    else if(test){
        using namespace std::chrono_literals;
        player.push({'+',60});
        std::this_thread::sleep_for(250ms);
        if(!player.audible) status=4;
        player.push({'!',0});
        std::this_thread::sleep_for(100ms);
        auto before=player.audible.load(),frames=player.frames.load();
        std::this_thread::sleep_for(200ms);
        if(before!=player.audible||frames==player.frames) status=5;
        std::cout<<"null output frames "<<player.frames<<" status "<<status<<'\n';
    }else{
        std::cout<<"FUUB DX-1 | +60 play, -60 release, b50 blend, m0 Single m1 Dual m2 Split, s66 split key, p1 pedal p0 lift, ! panic, q quit\n";
        std::string line;
        while(std::getline(std::cin,line)){
            std::istringstream input(line);
            char action;
            int key;
            while(input>>action){
                if(action=='q') goto done;
                if(action=='!'){player.push({'!',0});continue;}
                if(!(input>>key)||key<0||key>127) break;
                if(action=='+'||action=='-'||action=='s'||action=='m'||action=='p'||(action=='b'&&key<=100)) player.push({action,key});
            }
        }
    }
done:
    ma_device_uninit(&device);
    ma_context_uninit(&context);
    return status;
}
