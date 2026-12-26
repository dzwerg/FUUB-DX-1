#include "midi.hpp"
#include <iostream>

int main(){
    fuub::Synth synth;
    synth.prepare(48000);
    fuub::MidiInput input;
    auto send=[&](std::initializer_list<int> bytes){
        for(int b:bytes)input.byte(b);
        input.render(synth);
    };
    send({0x90,60});
    if(synth.paths())return 1;
    send({0xf8,100,64,90,0x91,60,96});
    if(synth.paths()!=6)return 2;
    send({0xb0,1,80,64,127,0x90,60,0,64,0,0xa1,60,99,0xe1,0,65});
    if(input.wheel!=80||synth.blend!=80/127.)return 3;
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
    input.render(synth);
    if(synth.paths()||input.overflow)return 10;
    send({72,100});
    if(synth.paths()!=2)return 11;
    std::cout<<"PASS MIDI byte stream, running status, channel isolation, pedal, wheel, Panic and overload recovery\n";
}
