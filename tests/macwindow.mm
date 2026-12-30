// Exercise the standalone Cocoa adapter on the disposable macOS runner.
#import <Cocoa/Cocoa.h>
#include "window.hpp"
#include <iostream>

int main(int argc,char **argv){
    @autoreleasepool {
        if(argc!=2)return 1;
        fuub::Controls controls;
        double values[fuub::Controls::count];
        for(int i=0;i<fuub::Controls::count;i++){
            const auto &p=controls.params[i];
            values[i]=p.normalized(p.initial);
        }
        int notes=0;
        auto panel=fuub::ui::openWindow(nullptr,{controls.params,
            [&](int i){return values[i];},[&](int i,double n){values[i]=n;},
            [](int,bool){},[&](int,bool on){notes+=on?1:-1;},[&]{notes=0;},
            [](int,bool,auto&){return false;}});
        NSWindow *host=nil;
        for(NSWindow *candidate in NSApp.windows)
            if([candidate.title isEqualToString:@"FYUB DX-1"])host=candidate;
        if(!panel||!host)return 2;
        NSView *view=host.contentView;
        auto click=[&](CGFloat x,CGFloat y){
            panel->pump();
            // AppKit can constrain the initial window to the hosted display.
            const auto bounds=view.bounds;
            NSPoint point=[view convertPoint:NSMakePoint(x*bounds.size.width/fuub::ui::W,
                y*bounds.size.height/fuub::ui::H) toView:nil];
            for(NSEventType type:{NSEventTypeLeftMouseDown,NSEventTypeLeftMouseUp}){
                NSEvent *event=[NSEvent mouseEventWithType:type location:point modifierFlags:0
                    timestamp:0 windowNumber:host.windowNumber context:nil eventNumber:1 clickCount:1 pressure:1];
                if(type==NSEventTypeLeftMouseDown)[view mouseDown:event];
                else [view mouseUp:event];
            }
        };
        click(225,110);click(400,179);
        if(panel->panel.get(72)!=23||panel->panel.get(6)!=5){
            NSLog(@"Bounds %@, B %.0f A %.0f",NSStringFromRect(view.bounds),
                  panel->panel.get(72),panel->panel.get(6));
            return 3;
        }
        for(int x:{462,523}){
            const auto seed=panel->panel.seed;
            click(x,110);
            if(panel->panel.seed==seed)return 8;
            click(968,40);
            if(panel->panel.get(72)!=23||panel->panel.get(6)!=5)return 9;
        }
        for(NSString *key in @[@"a",@"a",@"d",@"g"]){
            [view keyDown:[NSEvent keyEventWithType:NSEventTypeKeyDown location:NSZeroPoint
                modifierFlags:0 timestamp:0 windowNumber:host.windowNumber context:nil
                characters:key charactersIgnoringModifiers:key isARepeat:NO keyCode:0]];
        }
        if(notes!=3)return 4;
        panel->pump();
        NSBitmapImageRep *bitmap=[view bitmapImageRepForCachingDisplayInRect:view.bounds];
        if(!bitmap)return 5;
        [view cacheDisplayInRect:view.bounds toBitmapImageRep:bitmap];
        NSData *png=[bitmap representationUsingType:NSBitmapImageFileTypePNG properties:@{}];
        if(![png writeToFile:[NSString stringWithUTF8String:argv[1]] atomically:YES])return 6;
        [host.delegate windowDidResignKey:[NSNotification notificationWithName:
            NSWindowDidResignKeyNotification object:host]];
        if(notes)return 7;
        std::cout<<"PASS Cocoa standalone B edit, A isolation, key chord and focus release"<<std::endl;
    }
}
