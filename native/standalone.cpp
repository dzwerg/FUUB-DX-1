#ifndef NOMINMAX
#define NOMINMAX
#endif
#include "controls.hpp"
#include "midiport.hpp"
#include <charconv>
#ifdef FUUB_GUI
#include "ui/window.hpp"
#include "ui/memory.hpp"
#endif
#include "sysex.hpp"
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
#include <fstream>
#include <iomanip>
#include <thread>
#include <chrono>

struct Command { char action; int key; double value=0; };
struct Player {
    fuub::MidiInput midi;
    fuub::Controls controls;
    fuub::Synth& synth=controls.synth;
    std::array<Command,256> queue{};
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
                case '=': controls.apply(c.key,c.value); break;
                case 'w': synth.bend(c.value); break;
                case 'a': synth.pressure(c.key,c.value); break;
                case 'v': synth.on(c.key,c.key,c.value); break;
                case '+': synth.on(c.key,c.key,1); break;
                case '-': synth.off(c.key); break;
                case 'p': synth.sustain(c.key!=0); break;
                case '!': synth.panic(); break;
            }
        }
        midi.render(controls);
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
// Keep file I/O, history and parsing on the command thread.
class Console {
    Player& player;
    using Values=std::array<double,fuub::Controls::count>;
    Values values{},undo{};
    using Sources=std::array<fuub::dx::File,2>;
    Sources sources{},previousSources{};
    bool available=false;
    void commit(const Values& next,const Sources& files){
        previousSources=sources;
        sources=files;
        undo=values;
        available=true;
        for(int i=0;i<fuub::Controls::count;++i) if(values[i]!=next[i]){
            const auto& p=player.controls.params[i];
            player.push({'=',i,p.normalized(next[i])});
        }
        values=next;
    }
    bool valid(int i,double value) const {
        if(i<0||i>=fuub::Controls::count||!std::isfinite(value)) return false;
        const auto& p=player.controls.params[i];
        return value>=p.min && value<=p.max && (!p.steps || value==std::round(value));
    }
public:
    explicit Console(Player& p):player(p){
        for(int i=0;i<fuub::Controls::count;++i) values[i]=p.controls.params[i].initial;
    }
    void list() const {
        for(int i=0;i<fuub::Controls::count;++i){
            const auto& p=player.controls.params[i];
            std::cout<<i+1<<" "<<p.name<<" = "<<values[i]<<" ["<<p.min<<", "<<p.max<<"]\n";
        }
    }
    bool write(std::ostream& out) const {
        out<<"FUUB1\n"<<std::setprecision(17);
        for(double x:values) out<<x<<'\n';
        return bool(out.flush());
    }
    bool edit(const std::string& line){
        std::istringstream input(line);
        std::string cmd;
        input>>cmd;
        if(cmd=="list"){list();return true;}
        if(cmd=="undo"){
            if(!available) return false;
            const auto previous=undo;
            const auto prior=previousSources;
            commit(previous,prior);
            return true;
        }
        Values next=values;
        auto files=sources;
        if(cmd=="import"||cmd=="export"||cmd=="bank"){
            std::string side,path;
            if(!(input>>side>>std::quoted(path))||(side!="A"&&side!="B")) return false;
            const int index=side=="B",start=6+index*66;
            if(cmd!="import")
                return fuub::dx::write(path,values.data()+start,files[index],cmd=="bank");
            unsigned slot=1;
            input>>std::ws;
            if(!input.eof()&&!(input>>slot)) return false;
            if(!slot||!fuub::dx::read(path,slot-1,files[index])) return false;
            const auto part=fuub::dx::parameters(files[index].voices[slot-1]);
            for(int i=0;i<66;++i){
                if(!valid(start+i,part[i])) return false;
                next[start+i]=part[i];
            }
        }else if(cmd=="set"){
            int id;
            double v;
            if(!(input>>id>>v)||id<1||!valid(id-1,v)) return false;
            next[id-1]=v;
        }else if(cmd=="copy"){
            std::string from;
            if(!(input>>from)||(from!="A"&&from!="B")) return false;
            files[from=="A"?1:0]=files[from=="A"?0:1];
            constexpr int width=(fuub::Controls::count-6)/2;
            for(int j=6;j<6+width;++j)
                next[from=="A"?j+width:j]=values[from=="A"?j:j+width];
        }else if(cmd=="save"||cmd=="load"){
            std::string path;
            if(!(input>>std::quoted(path))) return false;
            if(cmd=="save"){
                std::ofstream file(path);
                return write(file);
            }
            files={};
            std::ifstream file(path);
            std::string tag;
            if(!(file>>tag)||tag!="FUUB1") return false;
            for(int i=0;i<fuub::Controls::count;++i)
                if(!(file>>next[i])||!valid(i,next[i])) return false;
            if(file>>tag) return false;
        }else return false;
        commit(next,files);
        return true;
    }
    bool shortControl(char action,int key){
        const int id=action=='b'?1:action=='m'?2:3;
        const double value=id==1?key/100.:double(key);
        if(!valid(id-1,value)) return false;
        auto next=values;
        next[id-1]=value;
        commit(next,sources);
        return true;
    }
};

int main(int argc,char** argv){
    bool guiTest=argc==2&&std::string(argv[1])=="--gui-test";
    bool test=argc==2&&std::string(argv[1])=="--self-test";
    Player player;
    Console panel(player);
#ifdef FUUB_GUI
    if(argc==2&&std::string(argv[1])=="--midi-list"){fuub::MidiPort::list();return 0;}
    bool useMidi=argc>=2&&std::string(argv[1])=="--midi";
#ifdef _WIN32
    // Explorer creates a private console for console-subsystem executables.
    // Leave an existing shell and every command-line operation alone.
    if(argc==1||guiTest||useMidi){
        DWORD owner{};
        if(GetConsoleProcessList(&owner,1)==1&&owner==GetCurrentProcessId())FreeConsole();
    }
#endif
    fuub::MidiPort port;
    if(useMidi){
        if(argc!=3)return 11;
        unsigned index=0;
        auto end=argv[2]+std::strlen(argv[2]);
        auto result=std::from_chars(argv[2],end,index);
        if(result.ec!=std::errc{}||result.ptr!=end||!port.open(index,player.midi)){
            std::cerr<<"Cannot open MIDI source. Use --midi-list to select a device.\n";
            return 11;
        }
    }
#endif
    if(argc==2&&std::string(argv[1])=="--list"){panel.list();return 0;}
    if(argc==3&&std::string(argv[1])=="--check-preset"){
        std::ostringstream cmd;
        cmd<<"load "<<std::quoted(argv[2]);
        if(!panel.edit(cmd.str())) return 8;
        player.synth.prepare(48000);
        float frame[2]{};
        player.render(frame,1);
        return panel.write(std::cout)?0:9;
    }
    if(argc==2&&std::string(argv[1])=="--batch"){
        player.synth.prepare(48000);
        std::string command;
        while(std::getline(std::cin,command)){
            if(!panel.edit(command)) return 8;
            float frame[2]{};
            player.render(frame,1);
        }
        return panel.write(std::cout)?0:9;
    }
    if(test){
        if(!panel.edit("set 7 32")||!panel.edit("copy A")||!panel.edit("undo")||
           panel.edit("set 7 33")||panel.edit("set 0 1")) return 6;
        float frame[2]{};
        player.render(frame,1);
        if(player.synth.parts[0].algorithm!=31||player.synth.parts[1].algorithm!=21) return 7;
        panel.edit("set 7 5");
    }
    ma_device_config cfg=ma_device_config_init(ma_device_type_playback);
    cfg.playback.format=ma_format_f32;
    cfg.playback.channels=2;
    cfg.dataCallback=callback;
    cfg.pUserData=&player;
    ma_context context;
    ma_backend backend=ma_backend_null;
    if(ma_context_init((test||guiTest)?&backend:nullptr,(test||guiTest)?1:0,nullptr,&context)!=MA_SUCCESS) return 1;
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
    }
#ifdef FUUB_GUI
    else if(argc==1||guiTest||useMidi){
        std::array<double,fuub::Controls::count> values{};
        auto& params=player.controls.params;
        for(int i=0;i<fuub::Controls::count;++i)values[i]=params[i].normalized(params[i].initial);
        fuub::ui::Bank bank{fuub::ui::userBank(),params};
        fuub::ui::Bindings bindings{params,
            [&](int i){
                if(useMidi){
                    int raw=player.midi.updates[i].exchange(-1);
                    if(raw>=0)values[i]=fuub::MidiInput::scaled(params[i],raw);
                }
                return values[i];
            },
            [&](int i,double n){values[i]=n;player.push({'=',i,n});},
            [](int,bool){},
            [&](int pitch,bool on){player.push({on?'+':'-',pitch});},
            [&]{player.push({'!',0});},
            [&](int slot,bool save,auto& snapshot){return bank.access(slot,save,snapshot);}};
        if(useMidi){
            bindings.arm=[&](int id){player.midi.arm(id);};
            bindings.unmap=[&](int id){player.midi.unlink(id);};
            bindings.learnStatus=[&](int id){return player.midi.link(id);};
        }
        auto window=fuub::ui::openWindow(nullptr,std::move(bindings));
        status=window?window->run():10;
    }
#endif
    else{
        std::cout<<"FUUB DX-1 | +60 play, -60 release, b50 blend, m0 Single m1 Dual m2 Split, s66 split key, p1 pedal p0 lift, ! panic, q quit\n";
        std::cout<<"list | set ID VALUE | copy A/B | undo | save/load PATH | v NOTE VELOCITY | a NOTE PRESSURE | w SEMITONES\n";
        std::cout<<"import A FILE.syx [1-32] | export A FILE.syx | bank A FILE.syx (or B)\n";
        std::string line;
        while(std::getline(std::cin,line)){
            std::istringstream input(line);
            if(line.size()>1&&line[1]>='a'&&line[1]<='z'){
                if(!panel.edit(line)) std::cerr<<"Invalid command, parameter or file\n";
                continue;
            }
            char action;
            int key;
            while(input>>action){
                if(action=='q') goto done;
                if(action=='!'){player.push({'!',0});continue;}
                if(action=='w'){
                    double bend;
                    if(input>>bend && std::isfinite(bend) && std::abs(bend)<=24) player.push({'w',0,bend});
                    continue;
                }
                if(!(input>>key)||key<0||key>127) break;
                if(action=='b'||action=='s'||action=='m') panel.shortControl(action,key);
                else if(action=='v'||action=='a'){
                    int v;
                    if(!(input>>v)||v<0||v>127) break;
                    player.push({action=='v'&&!v?'-':action,key,v/127.});
                }else if(action=='+'||action=='-'||action=='p') player.push({action,key});
            }
        }
    }
done:
    ma_device_uninit(&device);
    ma_context_uninit(&context);
    return status;
}
