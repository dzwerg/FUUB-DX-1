// Load the extracted VST3 in a disposable Win32 parent, without registration.
#define NOMINMAX
#include <windows.h>
#include "pluginterfaces/base/ipluginbase.h"
#include "pluginterfaces/gui/iplugview.h"
#include "pluginterfaces/vst/ivsteditcontroller.h"
#include "pluginterfaces/vst/ivstmidilearn.h"
#include <iostream>

using namespace Steinberg;
int wmain(int argc,wchar_t** argv){
    if(argc!=2)return 1;
    auto module=LoadLibraryExW(argv[1],nullptr,
        LOAD_LIBRARY_SEARCH_DLL_LOAD_DIR|LOAD_LIBRARY_SEARCH_DEFAULT_DIRS);
    if(!module)return 2;
    auto init=reinterpret_cast<bool(*)()>(GetProcAddress(module,"InitDll"));
    auto get=reinterpret_cast<IPluginFactory*(*)()>(GetProcAddress(module,"GetPluginFactory"));
    auto done=reinterpret_cast<bool(*)()>(GetProcAddress(module,"ExitDll"));
    if(!init||!get||!done||!init())return 3;
    auto factory=get();
    PClassInfo info{};
    if(!factory||factory->getClassInfo(0,&info)!=kResultOk)return 4;
    Vst::IEditController* controller=nullptr;
    if(factory->createInstance(info.cid,Vst::IEditController::iid,(void**)&controller)!=kResultOk)return 5;
    if(controller->initialize(nullptr)!=kResultOk)return 6;
    auto parent=CreateWindowW(L"STATIC",L"FYUB VST3 test",WS_POPUP,0,0,1140,710,
                              nullptr,nullptr,GetModuleHandleW(nullptr),nullptr);
    if(!parent)return 7;
    for(int width:{1140,798}){
        auto view=controller->createView(Vst::ViewType::kEditor);
        if(!view||view->attached(parent,kPlatformTypeHWND)!=kResultOk)return 8;
        ViewRect rect(0,0,width,710);
        if(view->checkSizeConstraint(&rect)!=kResultOk||view->onSize(&rect)!=kResultOk)return 9;
        auto child=GetWindow(parent,GW_CHILD);
        RECT client{};
        if(!child||!GetClientRect(child,&client)||client.right!=width||
           client.bottom!=rect.getHeight())return 10;
        auto click=[&](int x,int y){
            SendMessageW(child,WM_TIMER,1,0);
            auto pos=MAKELPARAM(MulDiv(x,width,1140),MulDiv(y,client.bottom,710));
            SendMessageW(child,WM_LBUTTONDOWN,MK_LBUTTON,pos);
            SendMessageW(child,WM_LBUTTONUP,0,pos);
        };
        click(225,110);
        click(width==1140?400:358,179);
        if(controller->getParamNormalized(73)!=(width==1140?22.:21.)/31||
           controller->getParamNormalized(7)!=4./31)return 11;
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
        }
        if(view->removed()!=kResultOk||GetWindow(parent,GW_CHILD))return 14;
        view->release();
        std::cout<<"PASS Win32 VST3 view "<<width<<", B edit, A isolation, MIDI Learn and unlink\n";
    }
    DestroyWindow(parent);
    controller->terminate();
    controller->release();
    factory->release();
    if(!done()||!FreeLibrary(module))return 15;
}
