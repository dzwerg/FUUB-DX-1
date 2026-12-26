// Parameter pages for the standalone instrument. Hosts use the same AU tree.
#pragma once
#import <UIKit/UIKit.h>
#import "Unit.h"
#include <cmath>

@interface PatchEditor : UITableViewController
@property(nonatomic,strong) AUAudioUnit *unit;
@property(nonatomic,strong) NSDictionary *undoState;
@property(nonatomic,strong) UISegmentedControl *section;
@end

@implementation PatchEditor
- (void)viewDidLoad {
    [super viewDidLoad];
    self.section = [[UISegmentedControl alloc] initWithItems:@[@"Main",@"A",@"B"]];
    self.section.selectedSegmentIndex = 0;
    [self.section addTarget:self action:@selector(refresh) forControlEvents:UIControlEventValueChanged];
    self.navigationItem.titleView = self.section;
    self.navigationItem.rightBarButtonItem = [[UIBarButtonItem alloc]
        initWithBarButtonSystemItem:UIBarButtonSystemItemDone target:self action:@selector(done)];
    self.navigationItem.leftBarButtonItem = [[UIBarButtonItem alloc]
        initWithTitle:@"Undo" style:UIBarButtonItemStylePlain target:self action:@selector(undo)];
    self.navigationItem.leftBarButtonItem.enabled = NO;
    self.tableView.rowHeight = 84;
}
- (void)done { [self dismissViewControllerAnimated:YES completion:nil]; }
- (void)refresh { [self.tableView reloadData]; }
- (void)snapshot {
    self.undoState = self.unit.fullState;
    self.navigationItem.leftBarButtonItem.enabled = YES;
}
- (void)undo {
    NSDictionary *state = self.undoState;
    if (!state) return;
    [self snapshot];
    self.unit.fullState = state;
    [self refresh];
}
- (NSInteger)numberOfSectionsInTableView:(UITableView *)tableView {
    return self.section.selectedSegmentIndex ? 8 : 2;
}
- (NSInteger)tableView:(UITableView *)tableView numberOfRowsInSection:(NSInteger)section {
    if (!self.section.selectedSegmentIndex) return section ? 2 : 6;
    return section==7 ? 1 : (section ? 8 : 18);
}
- (NSString *)tableView:(UITableView *)tableView titleForHeaderInSection:(NSInteger)section {
    if (!self.section.selectedSegmentIndex) return section ? @"Local preset" : @"Performance and effects";
    if (!section) return @"Algorithm, filter and amplitude";
    return section==7 ? @"Copy" : [NSString stringWithFormat:@"Operator %ld",(long)section];
}
- (BOOL)isAction:(NSIndexPath *)path {
    return path.section==(self.section.selectedSegmentIndex ? 7 : 1);
}
- (UITableViewCell *)tableView:(UITableView *)tableView cellForRowAtIndexPath:(NSIndexPath *)path {
    UITableViewCell *cell = [[UITableViewCell alloc] initWithStyle:UITableViewCellStyleDefault reuseIdentifier:nil];
    NSInteger part = self.section.selectedSegmentIndex;
    if ([self isAction:path]) {
        cell.textLabel.text = part ? (part==1 ? @"Copy A to B" : @"Copy B to A") :
            (path.row ? @"Recall local preset" : @"Save local preset");
        cell.textLabel.textColor = self.view.tintColor;
        return cell;
    }
    NSInteger address = path.row+1;
    if (part) address += 6+(part-1)*66+(path.section ? 18+8*(path.section-1) : 0);
    AUParameter *p = [self.unit.parameterTree parameterWithAddress:address];
    UILabel *label = [UILabel new];
    label.tag = 500;
    label.adjustsFontSizeToFitWidth = YES;
    UISlider *slider = [UISlider new];
    slider.minimumValue = p.minValue;
    slider.maximumValue = p.maxValue;
    slider.value = p.value;
    slider.tag = address;
    slider.accessibilityLabel = p.displayName;
    [slider addTarget:self action:@selector(snapshot) forControlEvents:UIControlEventTouchDown];
    [slider addTarget:self action:@selector(edit:) forControlEvents:UIControlEventValueChanged];
    UIStackView *pair = [[UIStackView alloc] initWithArrangedSubviews:@[label,slider]];
    pair.axis = UILayoutConstraintAxisVertical;
    pair.spacing = 4;
    pair.translatesAutoresizingMaskIntoConstraints = NO;
    [cell.contentView addSubview:pair];
    UILayoutGuide *guide = cell.contentView.layoutMarginsGuide;
    [NSLayoutConstraint activateConstraints:@[
        [pair.leadingAnchor constraintEqualToAnchor:guide.leadingAnchor],
        [pair.trailingAnchor constraintEqualToAnchor:guide.trailingAnchor],
        [pair.centerYAnchor constraintEqualToAnchor:guide.centerYAnchor]
    ]];
    cell.selectionStyle = UITableViewCellSelectionStyleNone;
    [self describe:slider parameter:p];
    return cell;
}
- (void)describe:(UISlider *)slider parameter:(AUParameter *)p {
    UILabel *label = (UILabel *)[slider.superview viewWithTag:500];
    NSString *value = [NSString stringWithFormat:@"%.5g",slider.value];
    if (slider.tag==2) value = @[@"Single",@"Dual",@"Split"][(NSUInteger)slider.value];
    label.text = [NSString stringWithFormat:@"%@   %@",p.displayName,value];
    slider.accessibilityValue = value;
}
- (void)edit:(UISlider *)slider {
    AUParameter *p = [self.unit.parameterTree parameterWithAddress:slider.tag];
    if (p.unit==kAudioUnitParameterUnit_Indexed) slider.value = std::round(slider.value);
    p.value = slider.value;
    [self describe:slider parameter:p];
}
- (void)tableView:(UITableView *)tableView didSelectRowAtIndexPath:(NSIndexPath *)path {
    [tableView deselectRowAtIndexPath:path animated:YES];
    if (![self isAction:path]) return;
    NSInteger part = self.section.selectedSegmentIndex;
    NSUserDefaults *disk = NSUserDefaults.standardUserDefaults;
    if (part) {
        [self snapshot];
        AUParameterTree *tree = self.unit.parameterTree;
        for (NSInteger i=0;i<66;i++)
            [tree parameterWithAddress:(part==1?73:7)+i].value =
                [tree parameterWithAddress:(part==1?7:73)+i].value;
    } else if (path.row) {
        NSDictionary *state = [disk dictionaryForKey:@"fuub.patch"];
        if (!state) return;
        [self snapshot];
        self.unit.fullState = state;
    } else {
        [disk setObject:self.unit.fullState forKey:@"fuub.patch"];
    }
    [self refresh];
}
@end
