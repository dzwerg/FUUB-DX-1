#pragma once
#include "window.hpp"
#include "public.sdk/source/common/pluginview.h"
namespace fuub::ui {
using namespace Steinberg;
class View final : public CPluginView
#if SMTG_OS_LINUX
    ,public Linux::ITimerHandler
#endif
{
    IPtr<Vst::IEditController> owner;
    Bindings bindings;
    std::unique_ptr<Window> window;
#if SMTG_OS_LINUX
    IPtr<Linux::IRunLoop> loop;
public:
    REFCOUNT_METHODS(CPluginView)
    tresult PLUGIN_API queryInterface(const TUID uid,void** out) override {
        QUERY_INTERFACE(uid,out,Linux::ITimerHandler::iid,Linux::ITimerHandler)
        return CPluginView::queryInterface(uid,out);
    }
    void PLUGIN_API onTimer() override { if(window)window->pump(); }
#endif
public:
    View(Vst::IEditController* controller,Bindings b):owner(controller),bindings(std::move(b)){
        setRect(ViewRect(0,0,W,H));
    }
    tresult PLUGIN_API isPlatformTypeSupported(FIDString type) override {
#if SMTG_OS_LINUX
        auto platform=kPlatformTypeX11EmbedWindowID;
#elif SMTG_OS_WINDOWS
        auto platform=kPlatformTypeHWND;
#else
        auto platform=kPlatformTypeNSView;
#endif
        return type&&std::strcmp(type,platform)==0?kResultTrue:kResultFalse;
    }
    tresult PLUGIN_API attached(void* parent,FIDString type) override {
        if(!parent||window||isPlatformTypeSupported(type)!=kResultTrue)return kResultFalse;
        window=openWindow(parent,bindings);
        if(!window)return kResultFalse;
#if SMTG_OS_LINUX
        loop=FUnknownPtr<Linux::IRunLoop>(plugFrame);
        if(!loop||loop->registerTimer(this,16)!=kResultOk){
            window.reset();loop=nullptr;return kResultFalse;
        }
#endif
        window->resize(rect.getWidth(),rect.getHeight());
        window->pump();
        return CPluginView::attached(parent,type);
    }
    tresult PLUGIN_API removed() override {
#if SMTG_OS_LINUX
        if(loop)loop->unregisterTimer(this);
        loop=nullptr;
#endif
        window.reset();
        return CPluginView::removed();
    }
    tresult PLUGIN_API canResize() override {return kResultTrue;}
    tresult PLUGIN_API checkSizeConstraint(ViewRect* r) override {
        if(!r)return kInvalidArgument;
        int w=std::clamp<int>(r->getWidth(),798,2280);
        r->right=r->left+w;
        r->bottom=r->top+w*H/W;
        return kResultTrue;
    }
    tresult PLUGIN_API onSize(ViewRect* r) override {
        if(!r)return kInvalidArgument;
        if(window)window->resize(r->getWidth(),r->getHeight());
        return CPluginView::onSize(r);
    }
};
}
