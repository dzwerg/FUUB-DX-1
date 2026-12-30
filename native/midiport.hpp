#pragma once
#include "midi.hpp"
#include <iostream>
#if defined(_WIN32)
#include <windows.h>
#include <mmsystem.h>
#elif defined(__APPLE__)
#include <CoreMIDI/CoreMIDI.h>
#else
#include <glob.h>
#include <fcntl.h>
#include <poll.h>
#include <unistd.h>
#include <thread>
#endif

namespace fuub {
class MidiPort {
public:
    MidiPort()=default;
    MidiPort(const MidiPort&)=delete;
    MidiPort& operator=(const MidiPort&)=delete;
#if defined(_WIN32)
    HMIDIIN port=nullptr;
    static void CALLBACK receive(HMIDIIN,UINT kind,DWORD_PTR user,DWORD_PTR data,DWORD_PTR){
        if(kind!=MIM_DATA)return;
        auto& input=*reinterpret_cast<MidiInput*>(user);
        input.byte(data&255);
        input.byte((data>>8)&127);
        input.byte((data>>16)&127);
    }
    static void list(){
        for(UINT i=0;i<midiInGetNumDevs();i++){
            MIDIINCAPSA caps{};
            if(!midiInGetDevCapsA(i,&caps,sizeof(caps)))std::cout<<i<<" "<<caps.szPname<<'\n';
        }
    }
    bool open(unsigned index,MidiInput& input){
        return index<midiInGetNumDevs()&&midiInOpen(&port,index,reinterpret_cast<DWORD_PTR>(receive),
            reinterpret_cast<DWORD_PTR>(&input),CALLBACK_FUNCTION)==MMSYSERR_NOERROR&&
            midiInStart(port)==MMSYSERR_NOERROR;
    }
    ~MidiPort(){if(port){midiInStop(port);midiInReset(port);midiInClose(port);}}
#elif defined(__APPLE__)
    MIDIClientRef client=0;
    MIDIPortRef port=0;
    static void receive(const MIDIPacketList* list,void* user,void*){
        auto& input=*static_cast<MidiInput*>(user);
        const MIDIPacket *p=list->packet;
        for(UInt32 i=0;i<list->numPackets;i++){
            for(UInt16 k=0;k<p->length;k++)input.byte(p->data[k]);
            p=MIDIPacketNext(p);
        }
    }
    static void list(){
        for(ItemCount i=0;i<MIDIGetNumberOfSources();i++){
            CFStringRef name=nullptr;
            char label[512]{};
            MIDIObjectGetStringProperty(MIDIGetSource(i),kMIDIPropertyDisplayName,&name);
            if(name){CFStringGetCString(name,label,sizeof(label),kCFStringEncodingUTF8);CFRelease(name);}
            std::cout<<i<<" "<<label<<'\n';
        }
    }
    bool open(unsigned index,MidiInput& input){
        return index<MIDIGetNumberOfSources()&&
            !MIDIClientCreate(CFSTR("FYUB DX-1"),nullptr,nullptr,&client)&&
            !MIDIInputPortCreate(client,CFSTR("Keyboard"),receive,&input,&port)&&
            !MIDIPortConnectSource(port,MIDIGetSource(index),nullptr);
    }
    ~MidiPort(){if(port)MIDIPortDispose(port);if(client)MIDIClientDispose(client);}
#else
    std::atomic<bool> stop{false};
    std::thread reader;
    static std::string source(unsigned index,bool print){
        glob_t paths{};
        std::string name;
        if(!glob("/dev/snd/midiC*D*",0,nullptr,&paths)){
            for(size_t i=0;i<paths.gl_pathc;i++){
                if(print)std::cout<<i<<" "<<paths.gl_pathv[i]<<'\n';
                if(index==i)name=paths.gl_pathv[i];
            }
        }
        globfree(&paths);
        return name;
    }
    static void list(){source(0,true);}
    bool open(unsigned index,MidiInput& input){
        int fd=::open(source(index,false).c_str(),O_RDONLY|O_NONBLOCK|O_CLOEXEC);
        if(fd<0)return false;
        reader=std::thread([this,fd,&input]{
            pollfd event{fd,POLLIN,0};
            while(!stop.load()){
                int ready=poll(&event,1,25);
                if(!ready||(ready<0&&errno==EINTR))continue;
                if(ready<0||event.revents&(POLLERR|POLLHUP|POLLNVAL))break;
                unsigned char data[256];
                auto n=read(fd,data,sizeof(data));
                if(n<0&&(errno==EAGAIN||errno==EINTR))continue;
                if(n<=0)break;
                for(int i=0;i<n;i++)input.byte(data[i]);
            }
            close(fd);input.overflow.store(true);
        });
        return true;
    }
    ~MidiPort(){stop.store(true);if(reader.joinable())reader.join();}
#endif
};
}
