import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(96);
Config.setOverwriteOutput(true);
Config.setChromiumOpenGlRenderer("swangle");
Config.setConcurrency(2);
Config.setDelayRenderTimeoutInMilliseconds(120000);
Config.setPixelFormat("yuv420p");
