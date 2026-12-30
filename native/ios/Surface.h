#pragma once
#import <UIKit/UIKit.h>
#import "Unit.h"
@interface DXViewport : UIScrollView <UIScrollViewDelegate>
- (instancetype)initWithUnit:(AUAudioUnit *)unit;
@end
