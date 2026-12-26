// Simulator-only launch probe. Run after presenting the keyboard.
#pragma once
#include <cmath>
#include <algorithm>

static NSString *checkUnit(double rate) {
    NSError *error = nil;
    AudioComponentDescription desc = {kAudioUnitType_MusicDevice,'Fdx1','Fuub',0,0};
    FuubUnit *unit = [[FuubUnit alloc] initWithComponentDescription:desc options:0 error:&error];
    if (!unit) return error.localizedDescription ?: @"create";
    if (unit.parameterTree.allParameters.count != 138) return @"tree";
    if (rate==44100) {
        CGRect bounds=UIScreen.mainScreen.bounds;
        DXViewport *panel=[[DXViewport alloc] initWithUnit:unit];
        panel.frame=bounds;
        [panel layoutIfNeeded];
        UIView *surface=[panel.delegate viewForZoomingInScrollView:panel];
        if (!surface || std::abs(CGRectGetMidX(surface.frame)-CGRectGetMidX(panel.bounds))>1 ||
            std::abs(CGRectGetMidY(surface.frame)-CGRectGetMidY(panel.bounds))>1 ||
            surface.frame.size.width>bounds.size.width+1 || surface.frame.size.height>bounds.size.height+1)
            return @"panel fit";
        UIGraphicsImageRenderer *renderer=[[UIGraphicsImageRenderer alloc] initWithBounds:bounds];
        NSData *png=[renderer PNGDataWithActions:^(UIGraphicsImageRendererContext *ctx) {
            [panel.layer renderInContext:ctx.CGContext];
        }];
        NSString *file=[NSHomeDirectory() stringByAppendingPathComponent:@"Documents/panel.png"];
        if (![png writeToFile:file atomically:YES]) return @"panel capture";
    }
    PatchEditor *editor = [[PatchEditor alloc] initWithStyle:UITableViewStyleInsetGrouped];
    editor.unit = unit;
    [editor loadViewIfNeeded];
    NSInteger address = 0;
    for (NSInteger page=0;page<3;page++) {
        editor.section.selectedSegmentIndex = page;
        [editor refresh];
        for (NSInteger section=0;section<[editor numberOfSectionsInTableView:editor.tableView]-1;section++) {
            for (NSInteger row=0;row<[editor tableView:editor.tableView numberOfRowsInSection:section];row++) {
                NSIndexPath *index = [NSIndexPath indexPathForRow:row inSection:section];
                UITableViewCell *cell = [editor tableView:editor.tableView cellForRowAtIndexPath:index];
                if (![[cell.contentView viewWithTag:++address] isKindOfClass:UISlider.class])
                    return @"editor mapping";
            }
        }
    }
    if (address != 138) return @"editor count";
    AUParameter *algorithm = [unit.parameterTree parameterWithAddress:73];
    algorithm.value = 25;
    [editor tableView:editor.tableView didSelectRowAtIndexPath:[NSIndexPath indexPathForRow:0 inSection:7]];
    if ([unit.parameterTree parameterWithAddress:7].value != 25) return @"copy";
    [editor undo];
    NSDictionary *saved = unit.fullState;
    algorithm.value = 11;
    unit.fullState = @{@"version":@1,@"values":@[@1]};
    if (algorithm.value != 11) return @"invalid restore";
    unit.fullState = saved;
    if (algorithm.value != 25) return @"recall";
    AVAudioFormat *format = [[AVAudioFormat alloc] initStandardFormatWithSampleRate:rate channels:2];
    if (![unit.outputBusses[0] setFormat:format error:&error] ||
        ![unit allocateRenderResourcesAndReturnError:&error])
        return error.localizedDescription ?: @"allocate";
    AVAudioPCMBuffer *buffer = [[AVAudioPCMBuffer alloc] initWithPCMFormat:format frameCapacity:512];
    buffer.frameLength = 512;
    AUInternalRenderBlock render = unit.internalRenderBlock;
    AudioUnitRenderActionFlags flags = 0;
    AudioTimeStamp time = {};
    time.mFlags = kAudioTimeStampSampleTimeValid;
    AURenderEvent note = {};
    note.MIDI.eventType = AURenderEventMIDI;
    note.MIDI.eventSampleTime = 32;
    note.MIDI.length = 3;
    note.MIDI.data[0] = 144;
    note.MIDI.data[1] = 60;
    note.MIDI.data[2] = 100;
    double peak = 0;
    for (int block=0;block<5;++block) {
        time.mSampleTime = block*512;
        if (block==4) [unit reset];
        if (render(&flags,&time,512,0,buffer.mutableAudioBufferList,block ? nullptr : &note,nil))
            return @"render";
        for (int i=0;i<512;i++) {
            float v=buffer.floatChannelData[0][i];
            if (!std::isfinite(v) || v!=buffer.floatChannelData[1][i]) return @"stereo";
            if (((!block && i<32) || block==4) && v!=0) return @"timing/reset";
            peak=std::max(peak,std::abs(double(v)));
        }
    }
    [unit deallocateRenderResources];
    return peak>0.00001 ? nil : @"silence";
}

static void probeSimulator() {
    NSString *result = checkUnit(44100) ?: checkUnit(48000) ?: @"PASS";
    NSString *path = [NSHomeDirectory() stringByAppendingPathComponent:@"Documents/probe.txt"];
    [result writeToFile:path atomically:YES encoding:NSUTF8StringEncoding error:nil];
}
