// Build with -Inative -I<SDK>/framework. No host installation required.
#include "../native/mpc/src/Fuub.cpp"
#include <cassert>
#include <memory>
#include <iostream>

int main(){
    auto f=std::make_unique<Fuub>();
    assert(f->numParams()==165);
    f->prepare(48000,128);
    f->reset();
    f->set(1,37);f->set(2,2);f->set(3,77);
    mpc::ProcessContext ctx{};
    ctx.numFrames=128;
    auto snapshot=[&]{
        std::array<float,139> state;
        for(int i=0;i<139;i++)state[i]=f->getNormalised(i);
        return state;
    };
    auto tap=[&](int i){
        assert(!f->param(i).automatable);
        f->set(i,1);
        f->process(ctx);
        assert(!f->getBool(i));
        auto after=snapshot();
        f->process(ctx);
        assert(after==snapshot());
    };
    auto initial=f->internalSaveState();
    std::vector<std::array<float,139>> undo;
    for(int id=139;id<165;id++){
        if(id==163)continue;
        auto before=snapshot();
        undo.push_back(before);
        tap(id);
        auto after=snapshot();
        if(id!=143&&id!=153)assert(before!=after); // Algorithm may repeat.
        for(int i=0;i<139;i++)if(before[i]!=after[i]){
            assert(i<1||i>3);
            int k=id-139;
            if(k==0)assert(i>=7&&i<73);
            if(k==1)assert(i>=73);
            if(k==3)assert(i>=4&&i<=6);
            if(k>=4&&k<24){
                int local=(k-4)%10, offset=i-(k<14?7:73);
                assert(offset>=0&&offset<66);
                if(local==0)assert(offset==0);
                if(local==1)assert((offset>=2&&offset<=5)||offset==7||(offset>=14&&offset<18));
                if(local==2)assert(offset==8||offset==9);
                if(local==3)assert(offset>=18);
                if(local>=4)assert(offset>=18&&(offset-18)/8==local-4);
            }
        }
    }
    while(!undo.empty()){
        tap(163);
        assert(undo.back()==snapshot());
        undo.pop_back();
    }
    assert(initial==f->internalSaveState());
    auto before=snapshot();
    f->set(141,1);
    auto pending=f->internalSaveState();
    f->process(ctx);
    assert(snapshot()!=before);
    assert(f->internalLoadState(pending.data(),pending.size()));
    f->reset();
    f->process(ctx);
    tap(163);
    assert(snapshot()==before);
    // Previous MPCP v2 chunks ended immediately after the 139 sound controls.
    size_t end=12;
    for(int i=0;i<139;i++){
        auto id=f->param(i).id;
        assert(id==(i==0?"mix":i==1?"gain":i==2?"mode":i==3?"split":"fuub"+std::to_string(i)));
        end+=1+initial.at(end)+8;
    }
    initial.resize(end);
    initial[8]=139;
    initial.insert(initial.end(),4,0);
    tap(141);
    f->set(139,1);
    assert(f->internalLoadState(initial.data(),initial.size()));
    f->reset();
    f->process(ctx);
    assert(snapshot()==before);
    for(int i=0;i<68;i++){
        undo.push_back(snapshot());
        tap(141);
    }
    for(int i=0;i<64;i++){
        tap(163);
        assert(snapshot()==undo.back());
        undo.pop_back();
    }
    before=snapshot();
    tap(163);
    assert(snapshot()==before);
    std::cout<<"PASS 25 MPC dice, 64 Undo steps, protected controls and 139/165 recall\n";
}
