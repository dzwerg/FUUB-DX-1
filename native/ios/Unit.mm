#import "Unit.h"
#include "Render.hpp"

@implementation FuubUnit {
    AUAudioUnitBusArray *_inputs;
    AUAudioUnitBusArray *_outputs;
    fuub::Render _render;
    std::array<float,4096> _left, _right;
}
- (instancetype)initWithComponentDescription:(AudioComponentDescription)desc
                                    options:(AudioComponentInstantiationOptions)options
                                      error:(NSError **)error {
    self = [super initWithComponentDescription:desc options:options error:error];
    if (!self) return nil;
    AVAudioFormat *format = [[AVAudioFormat alloc] initStandardFormatWithSampleRate:48000 channels:2];
    AUAudioUnitBus *bus = [[AUAudioUnitBus alloc] initWithFormat:format error:error];
    if (!bus) return nil;
    bus.maximumChannelCount = 2;
    _inputs = [[AUAudioUnitBusArray alloc] initWithAudioUnit:self busType:AUAudioUnitBusTypeInput busses:@[]];
    _outputs = [[AUAudioUnitBusArray alloc] initWithAudioUnit:self busType:AUAudioUnitBusTypeOutput busses:@[bus]];
    self.maximumFramesToRender = 4096;
    return self;
}
- (AUAudioUnitBusArray *)inputBusses { return _inputs; }
- (AUAudioUnitBusArray *)outputBusses { return _outputs; }
- (NSInteger)virtualMIDICableCount { return 1; }
- (BOOL)allocateRenderResourcesAndReturnError:(NSError **)error {
    AVAudioFormat *format = _outputs[0].format;
    if (format.channelCount != 2 || format.isInterleaved ||
        format.commonFormat != AVAudioPCMFormatFloat32) {
        if (error) *error = [NSError errorWithDomain:NSOSStatusErrorDomain
            code:kAudioUnitErr_FormatNotSupported userInfo:nil];
        return NO;
    }
    _render.synth.prepare(format.sampleRate);
    return [super allocateRenderResourcesAndReturnError:error];
}
- (void)reset { _render.synth.panic(); }
- (AUInternalRenderBlock)internalRenderBlock {
    auto *render = &_render;
    const auto maximum = std::min<AUAudioFrameCount>(4096,self.maximumFramesToRender);
    auto *fallbackL = _left.data();
    auto *fallbackR = _right.data();
    return ^AUAudioUnitStatus(AudioUnitRenderActionFlags *flags, const AudioTimeStamp *time,
        AUAudioFrameCount count, NSInteger bus, AudioBufferList *out,
        const AURenderEvent *events, AURenderPullInputBlock pull) {
        if (bus != 0) return kAudioUnitErr_InvalidElement;
        if (count > maximum) return kAudioUnitErr_TooManyFramesToProcess;
        if (!out || out->mNumberBuffers != 2) return kAudioUnitErr_FormatNotSupported;
        if (!out->mBuffers[0].mData) out->mBuffers[0].mData = fallbackL;
        if (!out->mBuffers[1].mData) out->mBuffers[1].mData = fallbackR;
        for (int i=0;i<2;++i) out->mBuffers[i].mDataByteSize = sizeof(float)*count;
        auto *left = static_cast<float*>(out->mBuffers[0].mData);
        auto *right = static_cast<float*>(out->mBuffers[1].mData);
        if (!left || !right) return kAudioUnitErr_InvalidPropertyValue;
        unsigned pos = 0;
        for (auto *e = events; e; e = e->head.next) {
            double at = double(e->head.eventSampleTime) - time->mSampleTime;
            unsigned next = unsigned(std::clamp(at,double(pos),double(count)));
            render->write(left,right,pos,next);
            pos = next;
            if (e->head.eventType == AURenderEventMIDI)
                render->midi(e->MIDI.data,e->MIDI.length);
        }
        render->write(left,right,pos,count);
        return noErr;
    };
}
@end

@interface FuubFactory : NSObject <AUAudioUnitFactory>
@end
@implementation FuubFactory
- (AUAudioUnit *)createAudioUnitWithComponentDescription:(AudioComponentDescription)desc
                                                  error:(NSError **)error {
    return [[FuubUnit alloc] initWithComponentDescription:desc options:0 error:error];
}
@end
