const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

if (!config.resolver.sourceExts.includes('cjs')) {
  config.resolver.sourceExts.push('cjs');
}

// Prevent Firebase dual-package hazard (CJS vs ESM @firebase/component & @firebase/app)
// in Metro when package.json exports are enabled.
const defaultResolveRequest = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleImport, platform) => {
  if (
    moduleImport.startsWith('@firebase/') ||
    moduleImport.startsWith('firebase/')
  ) {
    const nextContext = { ...context, isESMImport: true };
    return defaultResolveRequest
      ? defaultResolveRequest(nextContext, moduleImport, platform)
      : context.resolveRequest(nextContext, moduleImport, platform);
  }
  return defaultResolveRequest
    ? defaultResolveRequest(context, moduleImport, platform)
    : context.resolveRequest(context, moduleImport, platform);
};

module.exports = config;
