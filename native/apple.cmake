if(APPLE AND TARGET Fuub)
  target_link_libraries(Fuub PRIVATE "-framework CoreFoundation")
  target_link_libraries(hostcheck PRIVATE "-framework CoreFoundation")
endif()
# Embed the instrument inside the wrapper. No writes to user plug-in folders.
if(NOT APPLE OR NOT XCODE OR NOT VST3_SDK OR NOT FUUB_AUDIOUNIT_SDK)
  return()
endif()
enable_language(OBJCXX)
set(wrapper "${VST3_SDK}/public.sdk/source/vst/auwrapper")
add_library(FuubAU MODULE "${wrapper}/auwrapper.mm" "${wrapper}/aucocoaview.mm"
  "${wrapper}/NSDataIBStream.mm")
target_compile_options(FuubAU PRIVATE -std=c++23)
target_compile_definitions(FuubAU PRIVATE SMTG_AUWRAPPER_USES_AUSDK
  CA_USE_AUDIO_PLUGIN_ONLY=0 SMTG_AUCocoaUIBase_CLASS_NAME=FuubDX1CocoaView)
target_include_directories(FuubAU PRIVATE "${FUUB_AUDIOUNIT_SDK}/include")
target_link_libraries(FuubAU PRIVATE sdk_hosting "${FUUB_AUDIOUNIT_LIB}"
  "-framework AudioUnit" "-framework CoreMIDI" "-framework AudioToolbox"
  "-framework CoreFoundation" "-framework Carbon" "-framework Cocoa" "-framework CoreAudio")
set_target_properties(FuubAU PROPERTIES BUNDLE TRUE BUNDLE_EXTENSION "component"
  CXX_STANDARD 23 CXX_STANDARD_REQUIRED YES
  OBJCXX_STANDARD 23 OBJCXX_STANDARD_REQUIRED YES
  XCODE_ATTRIBUTE_CLANG_CXX_LANGUAGE_STANDARD "c++23"
  XCODE_ATTRIBUTE_WRAPPER_EXTENSION "component"
  XCODE_ATTRIBUTE_PRODUCT_BUNDLE_IDENTIFIER "io.github.dzwerg.fuubdx1.au"
  XCODE_ATTRIBUTE_INFOPLIST_FILE "${CMAKE_CURRENT_SOURCE_DIR}/AudioUnit.plist"
  XCODE_ATTRIBUTE_CODE_SIGNING_ALLOWED "NO")
add_dependencies(FuubAU Fuub)
add_custom_command(TARGET FuubAU POST_BUILD
  COMMAND ${CMAKE_COMMAND} -E copy_directory "${CMAKE_BINARY_DIR}/VST3/$<CONFIG>/Fuub.vst3"
    "${CMAKE_BINARY_DIR}/$<CONFIG>/FuubAU.component/Contents/Resources/plugin.vst3"
  VERBATIM)
