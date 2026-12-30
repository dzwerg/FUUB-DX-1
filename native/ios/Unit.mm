#import "Unit.h"
#include "Render.hpp"

@implementation FuubUnit {
    AUAudioUnitBusArray *_inputs;
    AUAudioUnitBusArray *_outputs;
    AUParameterTree *_tree;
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
    NSMutableArray *nodes = [NSMutableArray array];
    for (int i=0; i<fuub::Controls::count; ++i) {
        const auto& p = _render.controls.params[i];
        AUParameter *node = [AUParameterTree createParameterWithIdentifier:
            [NSString stringWithFormat:@"fuub%d",i+1]
            name:[NSString stringWithUTF8String:p.name.c_str()] address:i+1
            min:p.min max:p.max unit:(p.steps?kAudioUnitParameterUnit_Indexed:kAudioUnitParameterUnit_Generic)
            unitName:nil flags:kAudioUnitParameterFlag_IsReadable|kAudioUnitParameterFlag_IsWritable
            valueStrings:nil dependentParameters:nil];
        node.value = p.initial;
        [nodes addObject:node];
    }
    _tree = [AUParameterTree createTreeWithChildren:nodes];
    __weak FuubUnit *weakUnit = self;
    _tree.implementorValueObserver = ^(AUParameter *p, AUValue value) {
        FuubUnit *unit = weakUnit;
        if (unit) unit->_render.parameter(p.address,value);
    };
    _tree.implementorValueProvider = ^AUValue(AUParameter *p) {
        FuubUnit *unit = weakUnit;
        if (!unit || !p.address || p.address > fuub::Controls::count) return 0.f;
        return unit->_render.values[p.address-1].load();
    };
    return self;
}
- (AUParameterTree *)parameterTree { return _tree; }
- (NSDictionary *)fullState {
    NSMutableArray *values = [NSMutableArray array];
    for (auto& v : _render.values) [values addObject:@(v.load())];
    return @{@"version":@1,@"values":values};
}
- (void)setFullState:(NSDictionary *)state {
    if (![state isKindOfClass:NSDictionary.class] || ![state[@"version"] isEqual:@1]) return;
    NSArray *values = state[@"values"];
    if (![values isKindOfClass:NSArray.class] || values.count != fuub::Controls::count) return;
    for (int i=0;i<fuub::Controls::count;++i) {
        if (![values[i] isKindOfClass:NSNumber.class]) return;
        const auto& p = _render.controls.params[i];
        const float v = [values[i] floatValue];
        if (!std::isfinite(v) || v<float(p.min) || v>float(p.max) ||
            (p.steps && v!=std::round(v))) return;
    }
    for (int i=0;i<fuub::Controls::count;++i)
        [_tree parameterWithAddress:i+1].value = [values[i] floatValue];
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
        render->beginBlock();
        unsigned pos = 0;
        for (auto *e = events; e; e = e->head.next) {
            double at = double(e->head.eventSampleTime) - time->mSampleTime;
            unsigned next = unsigned(std::clamp(at,double(pos),double(count)));
            render->write(left,right,pos,next);
            pos = next;
            if (e->head.eventType == AURenderEventMIDI)
                render->midi(e->MIDI.data,e->MIDI.length);
            else if (e->head.eventType == AURenderEventParameter)
                render->parameter(e->parameter.parameterAddress,e->parameter.value,true);
        }
        render->write(left,right,pos,count);
        return noErr;
    };
}
@end

#import <CoreAudioKit/CoreAudioKit.h>
#import "Surface.h"
@interface FuubFactory : AUViewController <AUAudioUnitFactory>
@end
@implementation FuubFactory
- (AUAudioUnit *)createAudioUnitWithComponentDescription:(AudioComponentDescription)desc
                                                  error:(NSError **)error {
    FuubUnit *unit=[[FuubUnit alloc] initWithComponentDescription:desc options:0 error:error];
    if(unit) dispatch_async(dispatch_get_main_queue(),^{
        DXViewport *panel=[[DXViewport alloc] initWithUnit:unit];
        panel.frame=self.view.bounds;
        panel.autoresizingMask=UIViewAutoresizingFlexibleWidth|UIViewAutoresizingFlexibleHeight;
        [self.view addSubview:panel];
    });
    return unit;
}
@end
