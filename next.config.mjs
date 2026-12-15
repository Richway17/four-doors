/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config) => {
    // The AnomaPay SDK ships Rust/WebAssembly bindings (@anomaorg/arm-bindings)
    // that locate their .wasm binary relative to import.meta.url. Enable async
    // WebAssembly so webpack emits and loads the binary correctly.
    config.experiments = { ...config.experiments, asyncWebAssembly: true };
    return config;
  },
};

export default nextConfig;
