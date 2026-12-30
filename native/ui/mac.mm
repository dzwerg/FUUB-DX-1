#import <Cocoa/Cocoa.h>
#include "window.hpp"
using namespace fuub::ui;
@interface FuubInstrumentView : NSView <NSWindowDelegate>
@property(nonatomic,assign) fuub::ui::Window* surface;
@end
@implementation FuubInstrumentView
- (BOOL)isFlipped { return YES; }
- (BOOL)acceptsFirstResponder { return YES; }
- (void)drawRect:(NSRect)dirty {
    if(!_surface)return;
    _surface->refresh();
    CGColorSpaceRef space=CGColorSpaceCreateDeviceRGB();
    CGContextRef ctx=CGBitmapContextCreate(_surface->panel.data.data(),W,H,8,4*W,space,
        kCGBitmapByteOrder32Little|kCGImageAlphaNoneSkipFirst);
    CGImageRef image=CGBitmapContextCreateImage(ctx);
    CGContextRef screen=NSGraphicsContext.currentContext.CGContext;
    CGContextSaveGState(screen);
    CGContextTranslateCTM(screen,0,self.bounds.size.height);
    CGContextScaleCTM(screen,1,-1);
    CGContextDrawImage(screen,self.bounds,image);
    CGContextRestoreGState(screen);
    CGImageRelease(image);CGContextRelease(ctx);CGColorSpaceRelease(space);
}
- (void)send:(NSEvent*)e kind:(int)kind {
    if(!_surface)return;
    NSPoint pos=[self convertPoint:e.locationInWindow fromView:nil];
    _surface->width=self.bounds.size.width;
    _surface->height=self.bounds.size.height;
    _surface->input(kind,pos.x,pos.y);
    self.needsDisplay=YES;
}
- (void)mouseDown:(NSEvent*)e { [self send:e kind:0]; }
- (void)mouseDragged:(NSEvent*)e { [self send:e kind:1]; }
- (void)mouseUp:(NSEvent*)e { [self send:e kind:2]; }
- (BOOL)playKey:(NSEvent*)e pressed:(BOOL)pressed {
    if(!_surface)return NO;
    if(pressed&&(e.modifierFlags&(NSEventModifierFlagCommand|NSEventModifierFlagControl|NSEventModifierFlagOption)))return NO;
    NSString *letter=e.charactersIgnoringModifiers.uppercaseString;
    return letter.length==1 && _surface->typing([letter characterAtIndex:0],pressed);
}
- (void)keyDown:(NSEvent*)e {
    if(e.keyCode==53&&_surface){_surface->input(3);return;}
    if(![self playKey:e pressed:YES])[super keyDown:e];
}
- (void)keyUp:(NSEvent*)e { if(![self playKey:e pressed:NO])[super keyUp:e]; }
- (void)windowDidResignKey:(NSNotification*)notification { if(_surface)_surface->input(4); }
- (void)cancelOperation:(id)sender { if(_surface)_surface->input(3); }
- (void)windowWillClose:(NSNotification*)notification { [NSApp stop:nil]; }
- (void)tick:(NSTimer*)timer { if(_surface)_surface->pump(); }
@end
namespace fuub::ui {
struct CocoaPanel final : Window {
    FuubInstrumentView* view;
    NSWindow* frame;
    NSTimer* timer;
    CocoaPanel(void* parent,Bindings b):Window(std::move(b)){
        NSRect bounds=NSMakeRect(0,0,W,H);
        if(!parent){
            [NSApplication sharedApplication];
            [NSApp setActivationPolicy:NSApplicationActivationPolicyRegular];
        }
        view=[[FuubInstrumentView alloc] initWithFrame:bounds];
        view.surface=this;
        if(parent) [(__bridge NSView*)parent addSubview:view];
        else{
            frame=[[NSWindow alloc] initWithContentRect:bounds styleMask:
                NSWindowStyleMaskTitled|NSWindowStyleMaskClosable|NSWindowStyleMaskResizable
                backing:NSBackingStoreBuffered defer:NO];
            frame.title=@"FYUB DX-1";
            frame.releasedWhenClosed=NO;
            frame.contentView=view;frame.delegate=view;[frame makeFirstResponder:view];
            frame.contentAspectRatio=NSMakeSize(W,H);
            frame.contentMinSize=NSMakeSize(798,497);
            [frame center];[frame makeKeyAndOrderFront:nil];
        }
        timer=[NSTimer scheduledTimerWithTimeInterval:.025 target:view selector:@selector(tick:) userInfo:nil repeats:YES];
    }
    ~CocoaPanel() override {
        [timer invalidate];frame.delegate=nil;view.surface=nullptr;
        [view removeFromSuperview];[frame close];
    }
    void pump() override {if(refresh())view.needsDisplay=YES;}
    void resize(int w,int h) override {[view setFrameSize:NSMakeSize(w,h)];}
    int run() override { [NSApp activateIgnoringOtherApps:YES];[NSApp run];return 0; }
};
std::unique_ptr<Window> openWindow(void* parent,Bindings b){
    return std::make_unique<CocoaPanel>(parent,std::move(b));
}
}
