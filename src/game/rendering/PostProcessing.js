// PostProcessing System for "Effects to 11"

class PostProcessing {
  constructor(app) {
    this.app = app;
    this.time = 0;
    
    // Create filters
    this.createFilters();
  }

  createFilters() {
    const { Filter, GlProgram } = PIXI;

    // 1. RGB Split / Chromatic Aberration + Scanlines + Vignette Filter
    const fragmentShader = `
      precision mediump float;
      
      in vec2 vTextureCoord;
      in vec4 vColor;
      
      uniform sampler2D uTexture;
      uniform float uTime;
      uniform vec2 uDimensions;
      uniform float uShake;

      void main(void) {
        vec2 uv = vTextureCoord;
        
        // RGB Split amount
        float splitAmount = 0.002 + uShake * 0.01;
        vec2 splitOffset = vec2(splitAmount, 0.0);
        
        // Sample colors with offset
        vec4 r = texture(uTexture, uv - splitOffset);
        vec4 g = texture(uTexture, uv);
        vec4 b = texture(uTexture, uv + splitOffset);
        
        // Scanline effect
        float scanline = sin(uv.y * uDimensions.y * 0.5 + uTime * 10.0) * 0.04;
        
        // Combine
        vec4 color = vec4(r.r, g.g, b.b, g.a);
        color.rgb -= scanline;
        
        // Vignette
        vec2 center = uv - 0.5;
        float dist = length(center);
        float vignette = 1.0 - smoothstep(0.4, 1.0, dist);
        
        // Boost saturation/contrast for "Effects to 11" look
        color.rgb = pow(color.rgb, vec3(0.9)); // Slight gamma
        color.rgb *= 1.1; // Brightness boost
        
        gl_FragColor = color * vignette;
      }
    `;

    // In PixiJS v8, Filter construction is a bit different depending on exact version,
    // but usually new Filter(glProgram) or new Filter({ glProgram, resources })
    // For safety with the CDN version (likely 8.x), we try the standard approach.
    // If it fails, we catch it.
    
    try {
        // Simple filter construction for v8
        // We do not provide a vertex shader to let PixiJS use the default compatible one
        this.rgbFilter = new Filter({
            glProgram: new GlProgram({
                fragment: fragmentShader,
            }),
            resources: {
                uUniforms: {
                    uTime: { value: 0, type: 'f32' },
                    uDimensions: { value: [this.app.screen.width, this.app.screen.height], type: 'vec2<f32>' },
                    uShake: { value: 0, type: 'f32' }
                }
            }
        });

        // Add to stage
        this.app.stage.filters = [this.rgbFilter];
    } catch (e) {
        console.error("Failed to create custom filter:", e);
        // Fallback to simple blur if custom shader fails
        this.app.stage.filters = [new PIXI.BlurFilter({ strength: 0.5 })];
    }
  }

  update(delta, shakeAmount) {
    this.time += delta * 0.01;
    
    if (this.rgbFilter && this.rgbFilter.resources.uUniforms) {
        this.rgbFilter.resources.uUniforms.uTime = this.time;
        this.rgbFilter.resources.uUniforms.uShake = shakeAmount || 0;
    }
  }
  
  resize(width, height) {
      if (this.rgbFilter && this.rgbFilter.resources.uUniforms) {
          this.rgbFilter.resources.uUniforms.uDimensions = [width, height];
      }
  }
}
