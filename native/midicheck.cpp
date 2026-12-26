#include "midi.hpp"
#include <iostream>

int main(){
    fuub::Controls controls;
    auto& synth=controls.synth;
    synth.prepare(48000);
    fuub::MidiInput input;
    auto send=[&](std::initializer_list<int> bytes){
        for(int b:bytes)input.byte(b);
        input.render(controls);
    };
    send({0x90,60});
    if(synth.paths())return 1;
    send({0xf8,100,64,90,0x91,60,96});
    if(synth.paths()!=6)return 2;
    send({0xb0,1,80,64,127,0x90,60,0,64,0,0xa1,60,99,0xe1,0,65});
    if(input.updates[0]!=80||synth.blend!=80/127.)return 3;
    for(int i=0;i<96000;i++)if(!std::isfinite(synth.tick()))return 4;
    if(synth.paths()!=6)return 5;
    send({0xb0,64,0});
    for(int i=0;i<96000;i++)synth.tick();
    if(synth.paths()!=2)return 6;
    send({0x81,60,0});
    for(int i=0;i<96000;i++)synth.tick();
    if(synth.paths())return 7;
    send({0x90,60,0xf0,64,70,0xf7,80,0xc0,10,20,0xd1,42});
    if(synth.paths())return 8;
    send({0x90,48,100,0xb0,123,0});
    if(synth.paths())return 9;
    input.byte(0x90);
    for(int i=0;i<600;i++){input.byte(60);input.byte(100);}
    input.render(controls);
    if(synth.paths()||input.overflow)return 10;
    send({72,100});
    if(synth.paths()!=2)return 11;
    input.arm(73);
    send({0xb2,1,7,32,1,64,0,120,0});
    if(input.link(73)!=-2)return 12;
    send({0xb2,74,127});
    if(input.link(73)!=74||synth.parts[1].algorithm!=31)return 13;
    send({0xb3,74,0});
    if(synth.parts[1].algorithm!=31)return 14;
    send({0xb2,74,0});
    if(synth.parts[1].algorithm!=0||input.updates[72]!=0)return 15;
    input.unlink(73);
    send({0xb2,74,127});
    if(input.link(73)!=-1||synth.parts[1].algorithm!=0)return 16;
    std::cout<<"PASS standalone MIDI Learn, channel isolation, stepped control and unlink\n";
    std::cout<<"PASS MIDI byte stream, running status, channel isolation, pedal, wheel, Panic and overload recovery\n";
}
