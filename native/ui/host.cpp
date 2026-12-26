// Minimal Linux host for testing the editor exported by the built VST3 module.
#include "pluginterfaces/base/ipluginbase.h"
#include "pluginterfaces/gui/iplugview.h"
#include "pluginterfaces/vst/ivsteditcontroller.h"
#include "pluginterfaces/vst/ivstmidilearn.h"
#include <X11/Xlib.h>
#include <dlfcn.h>
#include <iostream>
#include <unistd.h>
#include <cstring>
using namespace Steinberg;
struct Frame: IPlugFrame,Linux::IRunLoop {
    Linux::ITimerHandler* timer=nullptr;
    uint32 PLUGIN_API addRef() override {return 1;}
    uint32 PLUGIN_API release() override {return 1;}
    tresult PLUGIN_API queryInterface(const TUID uid,void** out) override {
        QUERY_INTERFACE(uid,out,Linux::IRunLoop::iid,Linux::IRunLoop)
        QUERY_INTERFACE(uid,out,IPlugFrame::iid,IPlugFrame)
        return kNoInterface;
    }
    tresult PLUGIN_API resizeView(IPlugView* view,ViewRect* r) override {return view->onSize(r);}
    tresult PLUGIN_API registerTimer(Linux::ITimerHandler* t,Linux::TimerInterval) override {timer=t;return kResultOk;}
    tresult PLUGIN_API unregisterTimer(Linux::ITimerHandler*) override {timer=nullptr;return kResultOk;}
    tresult PLUGIN_API registerEventHandler(Linux::IEventHandler*,int) override{return kNotImplemented;}
    tresult PLUGIN_API unregisterEventHandler(Linux::IEventHandler*) override{return kNotImplemented;}
};
int main(int argc,char** argv){
    if(argc<2)return 1;
    auto d=XOpenDisplay(nullptr);
    if(!d)return 2;
    auto module=dlopen(argv[1],RTLD_NOW|RTLD_LOCAL);
    if(!module){std::cerr<<dlerror();return 3;}
    if(!reinterpret_cast<bool(*)(void*)>(dlsym(module,"ModuleEntry"))(module))return 4;
    auto factory=reinterpret_cast<IPluginFactory*(*)()>(dlsym(module,"GetPluginFactory"))();
    PClassInfo info{};
    factory->getClassInfo(0,&info);
    Vst::IEditController* controller=nullptr;
    if(factory->createInstance(info.cid,Vst::IEditController::iid,(void**)&controller)!=kResultOk)return 5;
    if(controller->initialize(nullptr)!=kResultOk)return 6;
    auto view=controller->createView(Vst::ViewType::kEditor);
    if(!view)return 7;
    Frame frame;
    view->setFrame(&frame);
    auto parent=XCreateSimpleWindow(d,DefaultRootWindow(d),0,0,1140,710,0,0,0);
    XStoreName(d,parent,"FUUB VST3 Host");
    XMapWindow(d,parent);XSync(d,False);
    if(view->attached(reinterpret_cast<void*>(parent),kPlatformTypeX11EmbedWindowID)!=kResultOk||!frame.timer)return 8;
    Window root,unused,*children=nullptr;
    unsigned count=0;
    XQueryTree(d,parent,&root,&unused,&children,&count);
    if(count!=1)return 9;
    auto click=[&](int x,int y){
        XEvent e{};
        e.xbutton.window=children[0];e.xbutton.button=1;e.xbutton.x=x;e.xbutton.y=y;
        for(int type:{ButtonPress,ButtonRelease}){
            e.type=type;
            XSendEvent(d,children[0],False,type==ButtonPress?ButtonPressMask:ButtonReleaseMask,&e);
        }
        XSync(d,False);frame.timer->onTimer();
    };
    click(225,110);
    click(400,179);
    if(controller->getParamNormalized(73)!=22./31||controller->getParamNormalized(7)!=4./31)return 10;
    std::cout<<"PASS loaded VST3, embedded view, engine B algorithm edit and A isolation"<<std::endl;
    double original[139]{};
    for(int i=1;i<=138;i++)original[i]=controller->getParamNormalized(i);
    const int dice[][2]={{140,110},{270,110},{462,110},{651,179},{752,179},
                         {212,179},{372,448},{633,445},{1023,448},{523,110}};
    for(auto& point:dice){
        click(point[0],point[1]);
        bool changed=false;
        for(int i=1;i<=138;i++){
            if(controller->getParamNormalized(i)!=original[i]){
                if(i==2||i==3)return 16;
                changed=true;
            }
        }
        if(!changed&&point!=dice[5])return 17; // Algorithm may repeat.
        click(968,40);
        for(int i=1;i<=138;i++)if(controller->getParamNormalized(i)!=original[i])return 18;
    }
    std::cout<<"PASS ten VST3 dice and Undo"<<std::endl;
    {
        FUnknownPtr<Vst::IMidiLearn> learn(controller);
        FUnknownPtr<Vst::IMidiMapping> mapping(controller);
        Vst::ParamID id{};
        click(600,47);
        if(!learn||!mapping||learn->onLiveMIDIControllerInput(0,2,74)!=kResultTrue||
           mapping->getMidiControllerAssignment(0,2,74,id)!=kResultOk||id!=73)return 12;
        click(755,47);
        if(mapping->getMidiControllerAssignment(0,2,74,id)==kResultOk)return 13;
        std::cout<<"PASS graphical MIDI Learn and unlink"<<std::endl;
    }
    if(argc==3&&std::strcmp(argv[2],"gallery")==0)click(85,180);
    if(argc==3)for(int i=0;i<500;i++){frame.timer->onTimer();usleep(16000);}
    view->removed();view->setFrame(nullptr);view->release();
    if(frame.timer)return 11;
    controller->terminate();controller->release();factory->release();
    reinterpret_cast<bool(*)()>(dlsym(module,"ModuleExit"))();
    dlclose(module);XFree(children);XDestroyWindow(d,parent);XCloseDisplay(d);
}
