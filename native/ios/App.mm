#import <UIKit/UIKit.h>
#import "Unit.h"
#import "Editor.h"
#import "Surface.h"
#if TARGET_OS_SIMULATOR
#import "Simulator.h"
#endif

@interface Keyboard : UIViewController
@end

@implementation Keyboard {
    AVAudioEngine *_engine;
    AVAudioUnit *_unit;
    UILabel *_status;
    UIButton *_start;
    UIButton *_edit;
    UISlider *_mix;
}
- (void)viewDidLoad {
    [super viewDidLoad];
    self.view.backgroundColor = [UIColor colorWithRed:.10 green:.12 blue:.14 alpha:1];
    UIStackView *stack = [UIStackView new];
    stack.axis = UILayoutConstraintAxisVertical;
    stack.spacing = 12;
    stack.translatesAutoresizingMaskIntoConstraints = NO;
    [self.view addSubview:stack];
    [NSLayoutConstraint activateConstraints:@[
        [stack.centerYAnchor constraintEqualToAnchor:self.view.safeAreaLayoutGuide.centerYAnchor],
        [stack.leadingAnchor constraintEqualToAnchor:self.view.safeAreaLayoutGuide.leadingAnchor constant:12],
        [stack.trailingAnchor constraintEqualToAnchor:self.view.safeAreaLayoutGuide.trailingAnchor constant:-12]
    ]];
    _status = [UILabel new];
    _status.text = @"FYUB DX-1   /   DATENZWERGS EDELSCHROTT";
    _status.textColor=UIColor.whiteColor;
    _status.adjustsFontSizeToFitWidth=YES;
    _status.font=[UIFont boldSystemFontOfSize:16];
    self.view.tintColor=[UIColor colorWithRed:.4 green:.92 blue:.83 alpha:1];
    [stack addArrangedSubview:_status];
    _start = [UIButton buttonWithType:UIButtonTypeSystem];
    [_start setTitle:@"Start audio" forState:UIControlStateNormal];
    [_start addTarget:self action:@selector(start) forControlEvents:UIControlEventTouchUpInside];
    _edit = [UIButton buttonWithType:UIButtonTypeSystem];
    [_edit setTitle:@"Edit sound" forState:UIControlStateNormal];
    _edit.enabled = NO;
    [_edit addTarget:self action:@selector(openEditor) forControlEvents:UIControlEventTouchUpInside];
    UIStackView *actions = [[UIStackView alloc] initWithArrangedSubviews:@[_start,_edit]];
    actions.distribution = UIStackViewDistributionFillEqually;
    [stack addArrangedSubview:actions];
    _mix = [UISlider new];
    _mix.value = .5;
    _mix.enabled = NO;
    _mix.accessibilityLabel = @"Part blend";
    [_mix addTarget:self action:@selector(blend:) forControlEvents:UIControlEventValueChanged];
    [stack addArrangedSubview:_mix];
    UIStackView *row = [UIStackView new];
    row.distribution = UIStackViewDistributionFillEqually;
    int pitch[] = {60,62,64,65,67,69,71,72};
    for (int i=0;i<8;i++) {
        UIButton *key = [UIButton buttonWithType:UIButtonTypeSystem];
        key.tag = pitch[i];
        key.backgroundColor=UIColor.systemGray6Color;
        key.tintColor=UIColor.labelColor;
        key.layer.borderWidth=1;
        [key setTitle:[@"CDEFGABC" substringWithRange:NSMakeRange(i,1)] forState:UIControlStateNormal];
        [key addTarget:self action:@selector(on:) forControlEvents:UIControlEventTouchDown];
        [key addTarget:self action:@selector(off:) forControlEvents:
            UIControlEventTouchUpInside|UIControlEventTouchUpOutside|UIControlEventTouchCancel];
        [row addArrangedSubview:key];
    }
    [row.heightAnchor constraintEqualToConstant:88].active = YES;
    [stack addArrangedSubview:row];
    UIButton *panic = [UIButton buttonWithType:UIButtonTypeSystem];
    [panic setTitle:@"Panic" forState:UIControlStateNormal];
    [panic addTarget:self action:@selector(panic) forControlEvents:UIControlEventTouchUpInside];
    [stack addArrangedSubview:panic];
    for (NSString *event in @[UIApplicationWillResignActiveNotification,AVAudioSessionInterruptionNotification])
        [NSNotificationCenter.defaultCenter addObserver:self selector:@selector(interrupt:) name:event object:nil];
}
- (void)start {
    NSError *error = nil;
    AVAudioSession *session = AVAudioSession.sharedInstance;
    if (![session setCategory:AVAudioSessionCategoryPlayback error:&error] ||
        ![session setActive:YES error:&error]) {
        _status.text = error.localizedDescription;
        return;
    }
    if (_unit) { [self resume]; return; }
    _start.enabled = NO;
    AudioComponentDescription desc = {kAudioUnitType_MusicDevice,'Fdx1','Fuub',0,0};
    [AUAudioUnit registerSubclass:FuubUnit.class asComponentDescription:desc
                            name:@"FUUB: i-DX1" version:1024];
    [AVAudioUnit instantiateWithComponentDescription:desc options:0
        completionHandler:^(AVAudioUnit *unit, NSError *failure){
            dispatch_async(dispatch_get_main_queue(), ^{
                self->_start.enabled = YES;
                if (!unit) { self->_status.text = failure.localizedDescription; return; }
                self->_engine = [AVAudioEngine new];
                self->_unit = unit;
                [self->_engine attachNode:unit];
                [self->_engine connect:unit to:self->_engine.mainMixerNode format:nil];
                [self resume];
            });
        }];
}
- (void)resume {
    NSError *error = nil;
    if (!_engine.running && ![_engine startAndReturnError:&error]) {
        _status.text = error.localizedDescription;
        return;
    }
    _edit.enabled = YES;
    _mix.enabled = YES;
    _status.text = @"i-DX1 · Ready";
    [_start setTitle:@"Resume audio" forState:UIControlStateNormal];
}
- (void)send:(uint8_t)status key:(uint8_t)key value:(uint8_t)value {
    uint8_t bytes[] = {status,key,value};
    AUScheduleMIDIEventBlock schedule = _unit.AUAudioUnit.scheduleMIDIEventBlock;
    if (schedule && _engine.running) schedule(AUEventSampleTimeImmediate,0,3,bytes);
}
- (void)on:(UIButton *)key { [self send:144 key:key.tag value:110]; }
- (void)off:(UIButton *)key { [self send:128 key:key.tag value:0]; }
- (void)blend:(UISlider *)slider {
    [_unit.AUAudioUnit.parameterTree parameterWithAddress:1].value = slider.value;
}
- (void)openEditor {
    [self panic];
    UIViewController *panel=[UIViewController new];
    panel.view=[[DXViewport alloc] initWithUnit:_unit.AUAudioUnit];
    panel.navigationItem.leftBarButtonItem=[[UIBarButtonItem alloc]
        initWithBarButtonSystemItem:UIBarButtonSystemItemDone target:self action:@selector(closePanel)];
    panel.navigationItem.rightBarButtonItem=[[UIBarButtonItem alloc]
        initWithTitle:@"Presets / values" style:UIBarButtonItemStylePlain target:self action:@selector(values)];
    UINavigationController *page=[[UINavigationController alloc] initWithRootViewController:panel];
    page.modalPresentationStyle=UIModalPresentationFullScreen;
    [self presentViewController:page animated:YES completion:nil];
}
- (void)closePanel {
    [self panic];
    [self dismissViewControllerAnimated:YES completion:nil];
}
- (void)values {
    PatchEditor *editor = [[PatchEditor alloc] initWithStyle:UITableViewStyleInsetGrouped];
    editor.unit = _unit.AUAudioUnit;
    UINavigationController *page = [[UINavigationController alloc] initWithRootViewController:editor];
    page.modalPresentationStyle = UIModalPresentationFullScreen;
    [self.presentedViewController presentViewController:page animated:YES completion:nil];
}
- (void)viewWillAppear:(BOOL)animated {
    [super viewWillAppear:animated];
    if (_unit) _mix.value = [_unit.AUAudioUnit.parameterTree parameterWithAddress:1].value;
}
- (void)panic { [self send:176 key:123 value:0]; }
- (void)interrupt:(NSNotification *)event {
    dispatch_async(dispatch_get_main_queue(), ^{
        [self->_engine stop];
        [self->_unit.AUAudioUnit reset];
        self->_status.text = @"Audio paused";
    });
}
@end

@interface App : UIResponder <UIApplicationDelegate>
@property(nonatomic,strong) UIWindow *window;
@end
@implementation App
- (BOOL)application:(UIApplication *)application didFinishLaunchingWithOptions:(NSDictionary *)options {
    self.window = [[UIWindow alloc] initWithFrame:UIScreen.mainScreen.bounds];
    self.window.rootViewController = [Keyboard new];
    [self.window makeKeyAndVisible];
#if TARGET_OS_SIMULATOR
    if ([NSProcessInfo.processInfo.arguments containsObject:@"--probe"]) {
        dispatch_async(dispatch_get_main_queue(), ^{
            probeSimulator(self.window.rootViewController.view);
        });
    }
#endif
    return YES;
}
@end
int main(int argc,char **argv){
    @autoreleasepool { return UIApplicationMain(argc,argv,nil,NSStringFromClass(App.class)); }
}
