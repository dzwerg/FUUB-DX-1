// Exercise the installed AU's public Cocoa UI factory in a separate process.
#import <Cocoa/Cocoa.h>
#import <AudioUnit/AUCocoaUIView.h>
#import <AudioToolbox/AudioToolbox.h>

static int capture(AudioUnit unit, NSString *path) {
    AudioUnitCocoaViewInfo info{};
    UInt32 size=sizeof(info);
    OSStatus status=AudioUnitGetProperty(unit,kAudioUnitProperty_CocoaUI,
        kAudioUnitScope_Global,0,&info,&size);
    if(status||size!=sizeof(info))return 4;
    NSURL *url=CFBridgingRelease(info.mCocoaAUViewBundleLocation);
    NSString *name=CFBridgingRelease(info.mCocoaAUViewClass[0]);
    NSBundle *bundle=[NSBundle bundleWithURL:url];
    if(![bundle load])return 5;
    id<AUCocoaUIBase> factory=[[[bundle classNamed:name] alloc] init];
    NSView *editor=[factory uiViewForAudioUnit:unit withSize:NSMakeSize(1140,710)];
    if(!editor||editor.subviews.count==0)return 6;
    NSWindow *host=[[NSWindow alloc] initWithContentRect:editor.bounds
        styleMask:NSWindowStyleMaskBorderless backing:NSBackingStoreBuffered defer:NO];
    host.releasedWhenClosed=NO;
    host.contentView=editor;
    [editor layoutSubtreeIfNeeded];
    NSBitmapImageRep *bitmap=[editor bitmapImageRepForCachingDisplayInRect:editor.bounds];
    if(!bitmap)return 7;
    [editor cacheDisplayInRect:editor.bounds toBitmapImageRep:bitmap];
    NSData *png=[bitmap representationUsingType:NSBitmapImageFileTypePNG properties:@{}];
    if(![png writeToFile:path atomically:YES])return 8;
    // Both accent colors must be present in the rendered instrument.
    int mint=0,amber=0;
    for(NSInteger y=0;y<bitmap.pixelsHigh;y+=4)
        for(NSInteger x=0;x<bitmap.pixelsWide;x+=4){
            NSColor *c=[[bitmap colorAtX:x y:y] colorUsingColorSpace:NSColorSpace.sRGBColorSpace];
            if(c.greenComponent>.7&&c.blueComponent>.6&&c.redComponent<.6)mint++;
            if(c.redComponent>.85&&c.greenComponent<.75&&c.blueComponent<.5)amber++;
        }
    NSLog(@"AU editor %@, %ld x %ld, mint %d amber %d",name,
        (long)bitmap.pixelsWide,(long)bitmap.pixelsHigh,mint,amber);
    [editor removeFromSuperview];
    [host close];
    return mint>10&&amber>10?0:9;
}
int main(int argc,char **argv){
    @autoreleasepool {
        if(argc!=2)return 1;
        [NSApplication sharedApplication];
        AudioComponentDescription desc={kAudioUnitType_MusicDevice,'Fdx1','Fuub',0,0};
        AudioComponent component=AudioComponentFindNext(nullptr,&desc);
        AudioUnit unit=nullptr;
        if(!component||AudioComponentInstanceNew(component,&unit)!=noErr)return 2;
        if(AudioUnitInitialize(unit)!=noErr)return 3;
        int result;
        @autoreleasepool {result=capture(unit,[NSString stringWithUTF8String:argv[1]]);}
        AudioUnitUninitialize(unit);
        AudioComponentInstanceDispose(unit);
        return result;
    }
}
