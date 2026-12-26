#import "Surface.h"
#include "../ui/portrait.hpp"
using fuub::ui::Portrait;
#include <memory>

@interface DXSurface : UIView
@property(nonatomic) BOOL portrait;
- (instancetype)initWithUnit:(AUAudioUnit *)unit;
@end

@implementation DXSurface {
    std::unique_ptr<fuub::Controls> _controls;
    std::unique_ptr<fuub::ui::Panel> _panel;
    UITouch *_editTouch;
    Portrait _compact;
    fuub::ui::Region _capture;
    AUParameterTree *_tree;
    AUParameterObserverToken _token;
}
- (instancetype)initWithUnit:(AUAudioUnit *)unit {
    using namespace fuub::ui;
    if (!(self=[super initWithFrame:CGRectMake(0,0,W,H)])) return nil;
    _tree=unit.parameterTree;
    __weak DXSurface *weakSelf=self;
    _token=[_tree tokenByAddingParameterObserver:^(AUParameterAddress address, AUValue value){
        dispatch_async(dispatch_get_main_queue(),^{ [weakSelf setNeedsDisplay]; });
    }];
    _controls=std::make_unique<fuub::Controls>();
    auto params=&_controls->params;
    auto tree=_tree;
    auto token=_token;
    auto send=[unit](uint8_t status,uint8_t key,uint8_t velocity){
        uint8_t bytes[]={status,key,velocity};
        auto schedule=unit.scheduleMIDIEventBlock;
        if(schedule) schedule(AUEventSampleTimeImmediate,0,3,bytes);
    };
    _panel=std::make_unique<Panel>(Bindings{*params,
        [tree,params](int i){return (*params)[i].normalized([tree parameterWithAddress:i+1].value);},
        [tree,params,token](int i,double n){
            [[tree parameterWithAddress:i+1] setValue:(*params)[i].plain(n) originator:token];
        },
        [tree,token](int i,bool begin){
            AUParameter *p=[tree parameterWithAddress:i+1];
            [p setValue:p.value originator:token atHostTime:0 eventType:
                (begin?AUParameterAutomationEventTypeTouch:AUParameterAutomationEventTypeRelease)];
        },
        [send](int key,bool on){send(on?0x90:0x80,key,on?100:0);},
        [send](){send(0xb0,120,0);}
    });
    self.multipleTouchEnabled=YES;
    self.contentMode=UIViewContentModeRedraw;
    return self;
}
- (void)dealloc {
    if(_token) [_tree removeParameterObserver:_token];
}
- (void)drawRect:(CGRect)dirty {
    using namespace fuub::ui;
    _panel->paint();
    auto space=CGColorSpaceCreateDeviceRGB();
    if(self.portrait)_compact.render(*_panel);
    auto& pixels=self.portrait?_compact.data:_panel->data;
    int w=self.portrait?Portrait::width:W;
    int h=self.portrait?Portrait::height:H;
    auto ctx=CGBitmapContextCreate(pixels.data(),w,h,8,4*w,space,
        kCGBitmapByteOrder32Little|kCGImageAlphaNoneSkipFirst);
    CGColorSpaceRelease(space);
    if(!ctx) return;
    auto image=CGBitmapContextCreateImage(ctx);
    [[UIImage imageWithCGImage:image] drawInRect:self.bounds];
    CGImageRelease(image);
    CGContextRelease(ctx);
}
static uintptr_t fingerID(UITouch *touch) {
    return reinterpret_cast<uintptr_t>((__bridge void *)touch);
}
- (void)touchesBegan:(NSSet<UITouch *> *)touches withEvent:(UIEvent *)event {
    for(UITouch *touch in touches){
        CGPoint p=[touch locationInView:self];
        auto region=self.portrait?Portrait::hit(_panel->browsing,p.x,p.y):Portrait::normal;
        p=CGPointMake(region.column(p.x),region.row(p.y));
        if(p.x<0||_panel->touchKey(fingerID(touch),p.x,p.y,true))continue;
        if(!_editTouch){
            _editTouch=touch;_capture=region;
            _panel->down(p.x,p.y);
        }
    }
    [self setNeedsDisplay];
}
- (void)touchesMoved:(NSSet<UITouch *> *)touches withEvent:(UIEvent *)event {
    for(UITouch *touch in touches){
        CGPoint p=[touch locationInView:self];
        auto region=touch==_editTouch?_capture:
            (self.portrait?Portrait::hit(_panel->browsing,p.x,p.y):Portrait::normal);
        p=CGPointMake(region.column(p.x),region.row(p.y));
        if(_panel->touchKey(fingerID(touch),p.x,p.y))continue;
        if(touch==_editTouch&&_panel->move)_panel->move(p.x,p.y);
    }
    [self setNeedsDisplay];
}
- (void)finishTouches:(NSSet<UITouch *> *)touches {
    for(UITouch *touch in touches){
        _panel->endTouch(fingerID(touch));
        if(touch==_editTouch){_editTouch=nil;_panel->up();}
    }
    [self setNeedsDisplay];
}
- (void)touchesEnded:(NSSet *)touches withEvent:(UIEvent *)event { [self finishTouches:touches]; }
- (void)touchesCancelled:(NSSet *)touches withEvent:(UIEvent *)event { [self finishTouches:touches]; }
- (void)didMoveToWindow {
    if(!self.window&&_panel){_editTouch=nil;_panel->release();}
}
@end

@implementation DXViewport {
    DXSurface *_surface;
    CGSize _lastSize;
    UIEdgeInsets _lastInsets;
}
- (instancetype)initWithUnit:(AUAudioUnit *)unit {
    if(!(self=[super initWithFrame:CGRectZero])) return nil;
    self.backgroundColor=UIColor.blackColor;
    self.delegate=self;
    self.contentInsetAdjustmentBehavior=UIScrollViewContentInsetAdjustmentNever;
    self.delaysContentTouches=NO;
    self.panGestureRecognizer.minimumNumberOfTouches=2;
    _surface=[[DXSurface alloc] initWithUnit:unit];
    [self addSubview:_surface];
    self.contentSize=_surface.bounds.size;
    self.maximumZoomScale=2;
    return self;
}
- (BOOL)gestureRecognizerShouldBegin:(UIGestureRecognizer *)gesture {
    if(gesture==self.panGestureRecognizer||gesture==self.pinchGestureRecognizer){
        for(NSUInteger i=0;i<gesture.numberOfTouches;i++){
            CGPoint p=[gesture locationOfTouch:i inView:_surface];
            if(p.y>=(_surface.portrait?Portrait::keys:561))return NO;
        }
    }
    return [super gestureRecognizerShouldBegin:gesture];
}
- (UIView *)viewForZoomingInScrollView:(UIScrollView *)scroll { return _surface; }
- (void)layoutSubviews {
    [super layoutSubviews];
    const UIEdgeInsets safe=self.safeAreaInsets;
    CGSize size=UIEdgeInsetsInsetRect(self.bounds,safe).size;
    if(size.width<=0 || size.height<=0 ||
       (CGSizeEqualToSize(_lastSize,size)&&UIEdgeInsetsEqualToEdgeInsets(_lastInsets,safe))) return;
    _lastSize=size;
    _lastInsets=safe;
    self.minimumZoomScale=MIN(1.,self.minimumZoomScale);
    self.zoomScale=1;
    _surface.portrait=size.width<size.height;
    CGSize layout=_surface.portrait?CGSizeMake(Portrait::width,Portrait::height):
                                  CGSizeMake(fuub::ui::W,fuub::ui::H);
    _surface.frame=CGRectMake(0,0,layout.width,layout.height);
    self.contentSize=layout;
    self.minimumZoomScale=MIN(1.5,MIN(size.width/layout.width,size.height/layout.height));
    self.zoomScale=self.minimumZoomScale;
    [self scrollViewDidZoom:self];
    self.contentOffset=CGPointMake(-self.contentInset.left,-self.contentInset.top);
}
- (void)scrollViewDidZoom:(UIScrollView *)scroll {
    const UIEdgeInsets safe=self.safeAreaInsets;
    CGSize size=UIEdgeInsetsInsetRect(self.bounds,safe).size;
    CGFloat x=MAX(0,(size.width-self.contentSize.width)/2);
    CGFloat y=MAX(0,(size.height-self.contentSize.height)/2);
    self.contentInset=UIEdgeInsetsMake(safe.top+y,safe.left+x,safe.bottom+y,safe.right+x);
}
@end
