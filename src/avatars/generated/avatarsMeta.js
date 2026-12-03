// GERADO por tools/sprites (npm run sprites:provisorios). Não edite à mão.
export const AVATARS_META = {
  "frameWidth": 80,
  "frameHeight": 128,
  "anchor": {
    "x": 40,
    "y": 123
  },
  "scale": 2,
  "directions": [
    "SE",
    "SW",
    "NE",
    "NW"
  ],
  "frames": [
    "idle0",
    "idle1",
    "walk0",
    "walk1",
    "walk2",
    "walk3",
    "sit",
    "wave0",
    "wave1"
  ],
  "anims": {
    "idle": {
      "frames": [
        "idle0",
        "idle0",
        "idle0",
        "idle0",
        "idle0",
        "idle1"
      ],
      "fps": 3,
      "repeat": -1
    },
    "walk": {
      "frames": [
        "walk0",
        "walk1",
        "walk2",
        "walk3"
      ],
      "fps": 8,
      "repeat": -1
    },
    "sit": {
      "frames": [
        "sit"
      ],
      "fps": 1,
      "repeat": -1
    },
    "wave": {
      "frames": [
        "wave0",
        "wave1",
        "wave0",
        "wave1",
        "wave0",
        "wave1"
      ],
      "fps": 6,
      "repeat": 0
    }
  },
  "layerOrder": [
    "hairBack",
    "body",
    "shoes",
    "bottom",
    "top",
    "beard",
    "hair",
    "acc"
  ],
  "ramps": {
    "skin_tan": {
      "d": "9e4539",
      "s": "cd683d",
      "b": "e6904e",
      "l": "fca790"
    },
    "skin_light": {
      "d": "cd683d",
      "s": "e6904e",
      "b": "fca790",
      "l": "fdcbb0"
    },
    "skin_deep": {
      "d": "45293f",
      "s": "6e2727",
      "b": "9e4539",
      "l": "cd683d"
    },
    "skin_pale": {
      "d": "e6904e",
      "s": "fca790",
      "b": "fdcbb0",
      "l": "ffffff"
    },
    "hair_brown": {
      "d": "2e222f",
      "s": "45293f",
      "b": "7a3045",
      "l": "9e4539",
      "h": "cd683d"
    },
    "hair_black": {
      "d": "2e222f",
      "s": "2e222f",
      "b": "3e3546",
      "l": "625565",
      "h": "7f708a"
    },
    "hair_blond": {
      "d": "9e4539",
      "s": "cd683d",
      "b": "f9c22b",
      "l": "fbb954",
      "h": "fbff86"
    },
    "hair_pink": {
      "d": "831c5d",
      "s": "a24b6f",
      "b": "cf657f",
      "l": "ed8099",
      "h": "eaaded"
    },
    "cloth_beige": {
      "d": "966c6c",
      "s": "ab947a",
      "b": "fdcbb0",
      "l": "ffffff"
    },
    "cloth_olive": {
      "d": "4c3e24",
      "s": "4c3e24",
      "b": "676633",
      "l": "a2a947"
    },
    "cloth_black": {
      "d": "2e222f",
      "s": "313638",
      "b": "3e3546",
      "l": "625565"
    },
    "cloth_red": {
      "d": "6e2727",
      "s": "ae2334",
      "b": "e83b3b",
      "l": "f68181"
    },
    "cloth_blue": {
      "d": "323353",
      "s": "484a77",
      "b": "4d65b4",
      "l": "4d9be6"
    },
    "cloth_teal": {
      "d": "0b5e65",
      "s": "0b8a8f",
      "b": "0eaf9b",
      "l": "30e1b9"
    },
    "cloth_white": {
      "d": "7f708a",
      "s": "9babb2",
      "b": "c7dcd0",
      "l": "ffffff"
    },
    "gold": {
      "d": "cd683d",
      "s": "f79617",
      "b": "f9c22b",
      "l": "fbff86"
    }
  },
  "pieces": {
    "body/m": {
      "file": "body/m.png",
      "layer": "body",
      "ramps": {
        "skin": "skin_tan"
      }
    },
    "body/f": {
      "file": "body/f.png",
      "layer": "body",
      "ramps": {
        "skin": "skin_tan"
      }
    },
    "hair/curly": {
      "file": "hair/curly.png",
      "layer": "hair",
      "ramps": {
        "hair": "hair_brown"
      }
    },
    "hair/long": {
      "file": "hair/long.png",
      "layer": "hair",
      "ramps": {
        "hair": "hair_black"
      }
    },
    "hair/long_back": {
      "file": "hair/long_back.png",
      "layer": "hairBack",
      "ramps": {
        "hair": "hair_black"
      }
    },
    "beard/short": {
      "file": "beard/short.png",
      "layer": "beard",
      "ramps": {
        "hair": "hair_brown"
      }
    },
    "top/tee_m": {
      "file": "top/tee_m.png",
      "layer": "top",
      "ramps": {
        "cloth": "cloth_beige"
      }
    },
    "top/crop_f": {
      "file": "top/crop_f.png",
      "layer": "top",
      "ramps": {
        "cloth": "cloth_olive"
      }
    },
    "bottom/baggy_m": {
      "file": "bottom/baggy_m.png",
      "layer": "bottom",
      "ramps": {
        "cloth": "cloth_black"
      }
    },
    "bottom/baggy_f": {
      "file": "bottom/baggy_f.png",
      "layer": "bottom",
      "ramps": {
        "cloth": "cloth_black"
      }
    },
    "shoes/sneakers": {
      "file": "shoes/sneakers.png",
      "layer": "shoes",
      "ramps": {
        "cloth": "cloth_white"
      }
    },
    "acc/chain": {
      "file": "acc/chain.png",
      "layer": "acc",
      "ramps": {
        "metal": "gold"
      }
    },
    "acc/earrings": {
      "file": "acc/earrings.png",
      "layer": "acc",
      "ramps": {
        "metal": "gold"
      }
    }
  },
  "presets": {
    "ele": {
      "label": "Ele",
      "build": "m",
      "layers": {
        "body": "body/m",
        "shoes": "shoes/sneakers",
        "bottom": "bottom/baggy_m",
        "top": "top/tee_m",
        "beard": "beard/short",
        "hair": "hair/curly",
        "acc": "acc/chain"
      },
      "colors": {}
    },
    "ela": {
      "label": "Ela",
      "build": "f",
      "layers": {
        "hairBack": "hair/long_back",
        "body": "body/f",
        "shoes": "shoes/sneakers",
        "bottom": "bottom/baggy_f",
        "top": "top/crop_f",
        "hair": "hair/long",
        "acc": "acc/earrings"
      },
      "colors": {
        "body": "skin_light"
      }
    }
  }
};
