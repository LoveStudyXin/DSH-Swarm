window.__ModuleLoader__.load({id:'dsh-local-hive',factory:(require)=>{var module={exports:{}},exports=module.exports;
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __export = (target, all) => {
  for (var name2 in all)
    __defProp(target, name2, { get: all[name2], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// vendor/qr/QRCode/QRMode.js
var require_QRMode = __commonJS({
  "vendor/qr/QRCode/QRMode.js"(exports, module2) {
    module2.exports = {
      MODE_NUMBER: 1 << 0,
      MODE_ALPHA_NUM: 1 << 1,
      MODE_8BIT_BYTE: 1 << 2,
      MODE_KANJI: 1 << 3
    };
  }
});

// vendor/qr/QRCode/QR8bitByte.js
var require_QR8bitByte = __commonJS({
  "vendor/qr/QRCode/QR8bitByte.js"(exports, module2) {
    var QRMode = require_QRMode();
    function QR8bitByte(data) {
      this.mode = QRMode.MODE_8BIT_BYTE;
      this.data = data;
    }
    QR8bitByte.prototype = {
      getLength: function() {
        return this.data.length;
      },
      write: function(buffer) {
        for (var i = 0; i < this.data.length; i++) {
          buffer.put(this.data.charCodeAt(i), 8);
        }
      }
    };
    module2.exports = QR8bitByte;
  }
});

// vendor/qr/QRCode/QRMath.js
var require_QRMath = __commonJS({
  "vendor/qr/QRCode/QRMath.js"(exports, module2) {
    var QRMath = {
      glog: function(n) {
        if (n < 1) {
          throw new Error("glog(" + n + ")");
        }
        return QRMath.LOG_TABLE[n];
      },
      gexp: function(n) {
        while (n < 0) {
          n += 255;
        }
        while (n >= 256) {
          n -= 255;
        }
        return QRMath.EXP_TABLE[n];
      },
      EXP_TABLE: new Array(256),
      LOG_TABLE: new Array(256)
    };
    for (i = 0; i < 8; i++) {
      QRMath.EXP_TABLE[i] = 1 << i;
    }
    var i;
    for (i = 8; i < 256; i++) {
      QRMath.EXP_TABLE[i] = QRMath.EXP_TABLE[i - 4] ^ QRMath.EXP_TABLE[i - 5] ^ QRMath.EXP_TABLE[i - 6] ^ QRMath.EXP_TABLE[i - 8];
    }
    var i;
    for (i = 0; i < 255; i++) {
      QRMath.LOG_TABLE[QRMath.EXP_TABLE[i]] = i;
    }
    var i;
    module2.exports = QRMath;
  }
});

// vendor/qr/QRCode/QRPolynomial.js
var require_QRPolynomial = __commonJS({
  "vendor/qr/QRCode/QRPolynomial.js"(exports, module2) {
    var QRMath = require_QRMath();
    function QRPolynomial(num, shift) {
      if (num.length === void 0) {
        throw new Error(num.length + "/" + shift);
      }
      var offset = 0;
      while (offset < num.length && num[offset] === 0) {
        offset++;
      }
      this.num = new Array(num.length - offset + shift);
      for (var i = 0; i < num.length - offset; i++) {
        this.num[i] = num[i + offset];
      }
    }
    QRPolynomial.prototype = {
      get: function(index) {
        return this.num[index];
      },
      getLength: function() {
        return this.num.length;
      },
      multiply: function(e) {
        var num = new Array(this.getLength() + e.getLength() - 1);
        for (var i = 0; i < this.getLength(); i++) {
          for (var j2 = 0; j2 < e.getLength(); j2++) {
            num[i + j2] ^= QRMath.gexp(QRMath.glog(this.get(i)) + QRMath.glog(e.get(j2)));
          }
        }
        return new QRPolynomial(num, 0);
      },
      mod: function(e) {
        if (this.getLength() - e.getLength() < 0) {
          return this;
        }
        var ratio = QRMath.glog(this.get(0)) - QRMath.glog(e.get(0));
        var num = new Array(this.getLength());
        for (var i = 0; i < this.getLength(); i++) {
          num[i] = this.get(i);
        }
        for (var x2 = 0; x2 < e.getLength(); x2++) {
          num[x2] ^= QRMath.gexp(QRMath.glog(e.get(x2)) + ratio);
        }
        return new QRPolynomial(num, 0).mod(e);
      }
    };
    module2.exports = QRPolynomial;
  }
});

// vendor/qr/QRCode/QRMaskPattern.js
var require_QRMaskPattern = __commonJS({
  "vendor/qr/QRCode/QRMaskPattern.js"(exports, module2) {
    module2.exports = {
      PATTERN000: 0,
      PATTERN001: 1,
      PATTERN010: 2,
      PATTERN011: 3,
      PATTERN100: 4,
      PATTERN101: 5,
      PATTERN110: 6,
      PATTERN111: 7
    };
  }
});

// vendor/qr/QRCode/QRUtil.js
var require_QRUtil = __commonJS({
  "vendor/qr/QRCode/QRUtil.js"(exports, module2) {
    var QRMode = require_QRMode();
    var QRPolynomial = require_QRPolynomial();
    var QRMath = require_QRMath();
    var QRMaskPattern = require_QRMaskPattern();
    var QRUtil = {
      PATTERN_POSITION_TABLE: [
        [],
        [6, 18],
        [6, 22],
        [6, 26],
        [6, 30],
        [6, 34],
        [6, 22, 38],
        [6, 24, 42],
        [6, 26, 46],
        [6, 28, 50],
        [6, 30, 54],
        [6, 32, 58],
        [6, 34, 62],
        [6, 26, 46, 66],
        [6, 26, 48, 70],
        [6, 26, 50, 74],
        [6, 30, 54, 78],
        [6, 30, 56, 82],
        [6, 30, 58, 86],
        [6, 34, 62, 90],
        [6, 28, 50, 72, 94],
        [6, 26, 50, 74, 98],
        [6, 30, 54, 78, 102],
        [6, 28, 54, 80, 106],
        [6, 32, 58, 84, 110],
        [6, 30, 58, 86, 114],
        [6, 34, 62, 90, 118],
        [6, 26, 50, 74, 98, 122],
        [6, 30, 54, 78, 102, 126],
        [6, 26, 52, 78, 104, 130],
        [6, 30, 56, 82, 108, 134],
        [6, 34, 60, 86, 112, 138],
        [6, 30, 58, 86, 114, 142],
        [6, 34, 62, 90, 118, 146],
        [6, 30, 54, 78, 102, 126, 150],
        [6, 24, 50, 76, 102, 128, 154],
        [6, 28, 54, 80, 106, 132, 158],
        [6, 32, 58, 84, 110, 136, 162],
        [6, 26, 54, 82, 110, 138, 166],
        [6, 30, 58, 86, 114, 142, 170]
      ],
      G15: 1 << 10 | 1 << 8 | 1 << 5 | 1 << 4 | 1 << 2 | 1 << 1 | 1 << 0,
      G18: 1 << 12 | 1 << 11 | 1 << 10 | 1 << 9 | 1 << 8 | 1 << 5 | 1 << 2 | 1 << 0,
      G15_MASK: 1 << 14 | 1 << 12 | 1 << 10 | 1 << 4 | 1 << 1,
      getBCHTypeInfo: function(data) {
        var d = data << 10;
        while (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G15) >= 0) {
          d ^= QRUtil.G15 << QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G15);
        }
        return (data << 10 | d) ^ QRUtil.G15_MASK;
      },
      getBCHTypeNumber: function(data) {
        var d = data << 12;
        while (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G18) >= 0) {
          d ^= QRUtil.G18 << QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G18);
        }
        return data << 12 | d;
      },
      getBCHDigit: function(data) {
        var digit = 0;
        while (data !== 0) {
          digit++;
          data >>>= 1;
        }
        return digit;
      },
      getPatternPosition: function(typeNumber) {
        return QRUtil.PATTERN_POSITION_TABLE[typeNumber - 1];
      },
      getMask: function(maskPattern, i, j2) {
        switch (maskPattern) {
          case QRMaskPattern.PATTERN000:
            return (i + j2) % 2 === 0;
          case QRMaskPattern.PATTERN001:
            return i % 2 === 0;
          case QRMaskPattern.PATTERN010:
            return j2 % 3 === 0;
          case QRMaskPattern.PATTERN011:
            return (i + j2) % 3 === 0;
          case QRMaskPattern.PATTERN100:
            return (Math.floor(i / 2) + Math.floor(j2 / 3)) % 2 === 0;
          case QRMaskPattern.PATTERN101:
            return i * j2 % 2 + i * j2 % 3 === 0;
          case QRMaskPattern.PATTERN110:
            return (i * j2 % 2 + i * j2 % 3) % 2 === 0;
          case QRMaskPattern.PATTERN111:
            return (i * j2 % 3 + (i + j2) % 2) % 2 === 0;
          default:
            throw new Error("bad maskPattern:" + maskPattern);
        }
      },
      getErrorCorrectPolynomial: function(errorCorrectLength) {
        var a = new QRPolynomial([1], 0);
        for (var i = 0; i < errorCorrectLength; i++) {
          a = a.multiply(new QRPolynomial([1, QRMath.gexp(i)], 0));
        }
        return a;
      },
      getLengthInBits: function(mode, type) {
        if (1 <= type && type < 10) {
          switch (mode) {
            case QRMode.MODE_NUMBER:
              return 10;
            case QRMode.MODE_ALPHA_NUM:
              return 9;
            case QRMode.MODE_8BIT_BYTE:
              return 8;
            case QRMode.MODE_KANJI:
              return 8;
            default:
              throw new Error("mode:" + mode);
          }
        } else if (type < 27) {
          switch (mode) {
            case QRMode.MODE_NUMBER:
              return 12;
            case QRMode.MODE_ALPHA_NUM:
              return 11;
            case QRMode.MODE_8BIT_BYTE:
              return 16;
            case QRMode.MODE_KANJI:
              return 10;
            default:
              throw new Error("mode:" + mode);
          }
        } else if (type < 41) {
          switch (mode) {
            case QRMode.MODE_NUMBER:
              return 14;
            case QRMode.MODE_ALPHA_NUM:
              return 13;
            case QRMode.MODE_8BIT_BYTE:
              return 16;
            case QRMode.MODE_KANJI:
              return 12;
            default:
              throw new Error("mode:" + mode);
          }
        } else {
          throw new Error("type:" + type);
        }
      },
      getLostPoint: function(qrCode) {
        var moduleCount = qrCode.getModuleCount();
        var lostPoint = 0;
        var row = 0;
        var col = 0;
        for (row = 0; row < moduleCount; row++) {
          for (col = 0; col < moduleCount; col++) {
            var sameCount = 0;
            var dark = qrCode.isDark(row, col);
            for (var r = -1; r <= 1; r++) {
              if (row + r < 0 || moduleCount <= row + r) {
                continue;
              }
              for (var c = -1; c <= 1; c++) {
                if (col + c < 0 || moduleCount <= col + c) {
                  continue;
                }
                if (r === 0 && c === 0) {
                  continue;
                }
                if (dark === qrCode.isDark(row + r, col + c)) {
                  sameCount++;
                }
              }
            }
            if (sameCount > 5) {
              lostPoint += 3 + sameCount - 5;
            }
          }
        }
        for (row = 0; row < moduleCount - 1; row++) {
          for (col = 0; col < moduleCount - 1; col++) {
            var count = 0;
            if (qrCode.isDark(row, col)) count++;
            if (qrCode.isDark(row + 1, col)) count++;
            if (qrCode.isDark(row, col + 1)) count++;
            if (qrCode.isDark(row + 1, col + 1)) count++;
            if (count === 0 || count === 4) {
              lostPoint += 3;
            }
          }
        }
        for (row = 0; row < moduleCount; row++) {
          for (col = 0; col < moduleCount - 6; col++) {
            if (qrCode.isDark(row, col) && !qrCode.isDark(row, col + 1) && qrCode.isDark(row, col + 2) && qrCode.isDark(row, col + 3) && qrCode.isDark(row, col + 4) && !qrCode.isDark(row, col + 5) && qrCode.isDark(row, col + 6)) {
              lostPoint += 40;
            }
          }
        }
        for (col = 0; col < moduleCount; col++) {
          for (row = 0; row < moduleCount - 6; row++) {
            if (qrCode.isDark(row, col) && !qrCode.isDark(row + 1, col) && qrCode.isDark(row + 2, col) && qrCode.isDark(row + 3, col) && qrCode.isDark(row + 4, col) && !qrCode.isDark(row + 5, col) && qrCode.isDark(row + 6, col)) {
              lostPoint += 40;
            }
          }
        }
        var darkCount = 0;
        for (col = 0; col < moduleCount; col++) {
          for (row = 0; row < moduleCount; row++) {
            if (qrCode.isDark(row, col)) {
              darkCount++;
            }
          }
        }
        var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
        lostPoint += ratio * 10;
        return lostPoint;
      }
    };
    module2.exports = QRUtil;
  }
});

// vendor/qr/QRCode/QRErrorCorrectLevel.js
var require_QRErrorCorrectLevel = __commonJS({
  "vendor/qr/QRCode/QRErrorCorrectLevel.js"(exports, module2) {
    module2.exports = {
      L: 1,
      M: 0,
      Q: 3,
      H: 2
    };
  }
});

// vendor/qr/QRCode/QRRSBlock.js
var require_QRRSBlock = __commonJS({
  "vendor/qr/QRCode/QRRSBlock.js"(exports, module2) {
    var QRErrorCorrectLevel = require_QRErrorCorrectLevel();
    function QRRSBlock(totalCount, dataCount) {
      this.totalCount = totalCount;
      this.dataCount = dataCount;
    }
    QRRSBlock.RS_BLOCK_TABLE = [
      // L
      // M
      // Q
      // H
      // 1
      [1, 26, 19],
      [1, 26, 16],
      [1, 26, 13],
      [1, 26, 9],
      // 2
      [1, 44, 34],
      [1, 44, 28],
      [1, 44, 22],
      [1, 44, 16],
      // 3
      [1, 70, 55],
      [1, 70, 44],
      [2, 35, 17],
      [2, 35, 13],
      // 4		
      [1, 100, 80],
      [2, 50, 32],
      [2, 50, 24],
      [4, 25, 9],
      // 5
      [1, 134, 108],
      [2, 67, 43],
      [2, 33, 15, 2, 34, 16],
      [2, 33, 11, 2, 34, 12],
      // 6
      [2, 86, 68],
      [4, 43, 27],
      [4, 43, 19],
      [4, 43, 15],
      // 7		
      [2, 98, 78],
      [4, 49, 31],
      [2, 32, 14, 4, 33, 15],
      [4, 39, 13, 1, 40, 14],
      // 8
      [2, 121, 97],
      [2, 60, 38, 2, 61, 39],
      [4, 40, 18, 2, 41, 19],
      [4, 40, 14, 2, 41, 15],
      // 9
      [2, 146, 116],
      [3, 58, 36, 2, 59, 37],
      [4, 36, 16, 4, 37, 17],
      [4, 36, 12, 4, 37, 13],
      // 10		
      [2, 86, 68, 2, 87, 69],
      [4, 69, 43, 1, 70, 44],
      [6, 43, 19, 2, 44, 20],
      [6, 43, 15, 2, 44, 16],
      // 11
      [4, 101, 81],
      [1, 80, 50, 4, 81, 51],
      [4, 50, 22, 4, 51, 23],
      [3, 36, 12, 8, 37, 13],
      // 12
      [2, 116, 92, 2, 117, 93],
      [6, 58, 36, 2, 59, 37],
      [4, 46, 20, 6, 47, 21],
      [7, 42, 14, 4, 43, 15],
      // 13
      [4, 133, 107],
      [8, 59, 37, 1, 60, 38],
      [8, 44, 20, 4, 45, 21],
      [12, 33, 11, 4, 34, 12],
      // 14
      [3, 145, 115, 1, 146, 116],
      [4, 64, 40, 5, 65, 41],
      [11, 36, 16, 5, 37, 17],
      [11, 36, 12, 5, 37, 13],
      // 15
      [5, 109, 87, 1, 110, 88],
      [5, 65, 41, 5, 66, 42],
      [5, 54, 24, 7, 55, 25],
      [11, 36, 12],
      // 16
      [5, 122, 98, 1, 123, 99],
      [7, 73, 45, 3, 74, 46],
      [15, 43, 19, 2, 44, 20],
      [3, 45, 15, 13, 46, 16],
      // 17
      [1, 135, 107, 5, 136, 108],
      [10, 74, 46, 1, 75, 47],
      [1, 50, 22, 15, 51, 23],
      [2, 42, 14, 17, 43, 15],
      // 18
      [5, 150, 120, 1, 151, 121],
      [9, 69, 43, 4, 70, 44],
      [17, 50, 22, 1, 51, 23],
      [2, 42, 14, 19, 43, 15],
      // 19
      [3, 141, 113, 4, 142, 114],
      [3, 70, 44, 11, 71, 45],
      [17, 47, 21, 4, 48, 22],
      [9, 39, 13, 16, 40, 14],
      // 20
      [3, 135, 107, 5, 136, 108],
      [3, 67, 41, 13, 68, 42],
      [15, 54, 24, 5, 55, 25],
      [15, 43, 15, 10, 44, 16],
      // 21
      [4, 144, 116, 4, 145, 117],
      [17, 68, 42],
      [17, 50, 22, 6, 51, 23],
      [19, 46, 16, 6, 47, 17],
      // 22
      [2, 139, 111, 7, 140, 112],
      [17, 74, 46],
      [7, 54, 24, 16, 55, 25],
      [34, 37, 13],
      // 23
      [4, 151, 121, 5, 152, 122],
      [4, 75, 47, 14, 76, 48],
      [11, 54, 24, 14, 55, 25],
      [16, 45, 15, 14, 46, 16],
      // 24
      [6, 147, 117, 4, 148, 118],
      [6, 73, 45, 14, 74, 46],
      [11, 54, 24, 16, 55, 25],
      [30, 46, 16, 2, 47, 17],
      // 25
      [8, 132, 106, 4, 133, 107],
      [8, 75, 47, 13, 76, 48],
      [7, 54, 24, 22, 55, 25],
      [22, 45, 15, 13, 46, 16],
      // 26
      [10, 142, 114, 2, 143, 115],
      [19, 74, 46, 4, 75, 47],
      [28, 50, 22, 6, 51, 23],
      [33, 46, 16, 4, 47, 17],
      // 27
      [8, 152, 122, 4, 153, 123],
      [22, 73, 45, 3, 74, 46],
      [8, 53, 23, 26, 54, 24],
      [12, 45, 15, 28, 46, 16],
      // 28
      [3, 147, 117, 10, 148, 118],
      [3, 73, 45, 23, 74, 46],
      [4, 54, 24, 31, 55, 25],
      [11, 45, 15, 31, 46, 16],
      // 29
      [7, 146, 116, 7, 147, 117],
      [21, 73, 45, 7, 74, 46],
      [1, 53, 23, 37, 54, 24],
      [19, 45, 15, 26, 46, 16],
      // 30
      [5, 145, 115, 10, 146, 116],
      [19, 75, 47, 10, 76, 48],
      [15, 54, 24, 25, 55, 25],
      [23, 45, 15, 25, 46, 16],
      // 31
      [13, 145, 115, 3, 146, 116],
      [2, 74, 46, 29, 75, 47],
      [42, 54, 24, 1, 55, 25],
      [23, 45, 15, 28, 46, 16],
      // 32
      [17, 145, 115],
      [10, 74, 46, 23, 75, 47],
      [10, 54, 24, 35, 55, 25],
      [19, 45, 15, 35, 46, 16],
      // 33
      [17, 145, 115, 1, 146, 116],
      [14, 74, 46, 21, 75, 47],
      [29, 54, 24, 19, 55, 25],
      [11, 45, 15, 46, 46, 16],
      // 34
      [13, 145, 115, 6, 146, 116],
      [14, 74, 46, 23, 75, 47],
      [44, 54, 24, 7, 55, 25],
      [59, 46, 16, 1, 47, 17],
      // 35
      [12, 151, 121, 7, 152, 122],
      [12, 75, 47, 26, 76, 48],
      [39, 54, 24, 14, 55, 25],
      [22, 45, 15, 41, 46, 16],
      // 36
      [6, 151, 121, 14, 152, 122],
      [6, 75, 47, 34, 76, 48],
      [46, 54, 24, 10, 55, 25],
      [2, 45, 15, 64, 46, 16],
      // 37
      [17, 152, 122, 4, 153, 123],
      [29, 74, 46, 14, 75, 47],
      [49, 54, 24, 10, 55, 25],
      [24, 45, 15, 46, 46, 16],
      // 38
      [4, 152, 122, 18, 153, 123],
      [13, 74, 46, 32, 75, 47],
      [48, 54, 24, 14, 55, 25],
      [42, 45, 15, 32, 46, 16],
      // 39
      [20, 147, 117, 4, 148, 118],
      [40, 75, 47, 7, 76, 48],
      [43, 54, 24, 22, 55, 25],
      [10, 45, 15, 67, 46, 16],
      // 40
      [19, 148, 118, 6, 149, 119],
      [18, 75, 47, 31, 76, 48],
      [34, 54, 24, 34, 55, 25],
      [20, 45, 15, 61, 46, 16]
    ];
    QRRSBlock.getRSBlocks = function(typeNumber, errorCorrectLevel) {
      var rsBlock = QRRSBlock.getRsBlockTable(typeNumber, errorCorrectLevel);
      if (rsBlock === void 0) {
        throw new Error("bad rs block @ typeNumber:" + typeNumber + "/errorCorrectLevel:" + errorCorrectLevel);
      }
      var length = rsBlock.length / 3;
      var list = [];
      for (var i = 0; i < length; i++) {
        var count = rsBlock[i * 3 + 0];
        var totalCount = rsBlock[i * 3 + 1];
        var dataCount = rsBlock[i * 3 + 2];
        for (var j2 = 0; j2 < count; j2++) {
          list.push(new QRRSBlock(totalCount, dataCount));
        }
      }
      return list;
    };
    QRRSBlock.getRsBlockTable = function(typeNumber, errorCorrectLevel) {
      switch (errorCorrectLevel) {
        case QRErrorCorrectLevel.L:
          return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
        case QRErrorCorrectLevel.M:
          return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
        case QRErrorCorrectLevel.Q:
          return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
        case QRErrorCorrectLevel.H:
          return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
        default:
          return void 0;
      }
    };
    module2.exports = QRRSBlock;
  }
});

// vendor/qr/QRCode/QRBitBuffer.js
var require_QRBitBuffer = __commonJS({
  "vendor/qr/QRCode/QRBitBuffer.js"(exports, module2) {
    function QRBitBuffer() {
      this.buffer = [];
      this.length = 0;
    }
    QRBitBuffer.prototype = {
      get: function(index) {
        var bufIndex = Math.floor(index / 8);
        return (this.buffer[bufIndex] >>> 7 - index % 8 & 1) == 1;
      },
      put: function(num, length) {
        for (var i = 0; i < length; i++) {
          this.putBit((num >>> length - i - 1 & 1) == 1);
        }
      },
      getLengthInBits: function() {
        return this.length;
      },
      putBit: function(bit) {
        var bufIndex = Math.floor(this.length / 8);
        if (this.buffer.length <= bufIndex) {
          this.buffer.push(0);
        }
        if (bit) {
          this.buffer[bufIndex] |= 128 >>> this.length % 8;
        }
        this.length++;
      }
    };
    module2.exports = QRBitBuffer;
  }
});

// vendor/qr/QRCode/index.js
var require_QRCode = __commonJS({
  "vendor/qr/QRCode/index.js"(exports, module2) {
    var QR8bitByte = require_QR8bitByte();
    var QRUtil = require_QRUtil();
    var QRPolynomial = require_QRPolynomial();
    var QRRSBlock = require_QRRSBlock();
    var QRBitBuffer = require_QRBitBuffer();
    function QRCode(typeNumber, errorCorrectLevel) {
      this.typeNumber = typeNumber;
      this.errorCorrectLevel = errorCorrectLevel;
      this.modules = null;
      this.moduleCount = 0;
      this.dataCache = null;
      this.dataList = [];
    }
    QRCode.prototype = {
      addData: function(data) {
        var newData = new QR8bitByte(data);
        this.dataList.push(newData);
        this.dataCache = null;
      },
      isDark: function(row, col) {
        if (row < 0 || this.moduleCount <= row || col < 0 || this.moduleCount <= col) {
          throw new Error(row + "," + col);
        }
        return this.modules[row][col];
      },
      getModuleCount: function() {
        return this.moduleCount;
      },
      make: function() {
        if (this.typeNumber < 1) {
          var typeNumber = 1;
          for (typeNumber = 1; typeNumber < 40; typeNumber++) {
            var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, this.errorCorrectLevel);
            var buffer = new QRBitBuffer();
            var totalDataCount = 0;
            for (var i = 0; i < rsBlocks.length; i++) {
              totalDataCount += rsBlocks[i].dataCount;
            }
            for (var x2 = 0; x2 < this.dataList.length; x2++) {
              var data = this.dataList[x2];
              buffer.put(data.mode, 4);
              buffer.put(data.getLength(), QRUtil.getLengthInBits(data.mode, typeNumber));
              data.write(buffer);
            }
            if (buffer.getLengthInBits() <= totalDataCount * 8)
              break;
          }
          this.typeNumber = typeNumber;
        }
        this.makeImpl(false, this.getBestMaskPattern());
      },
      makeImpl: function(test, maskPattern) {
        this.moduleCount = this.typeNumber * 4 + 17;
        this.modules = new Array(this.moduleCount);
        for (var row = 0; row < this.moduleCount; row++) {
          this.modules[row] = new Array(this.moduleCount);
          for (var col = 0; col < this.moduleCount; col++) {
            this.modules[row][col] = null;
          }
        }
        this.setupPositionProbePattern(0, 0);
        this.setupPositionProbePattern(this.moduleCount - 7, 0);
        this.setupPositionProbePattern(0, this.moduleCount - 7);
        this.setupPositionAdjustPattern();
        this.setupTimingPattern();
        this.setupTypeInfo(test, maskPattern);
        if (this.typeNumber >= 7) {
          this.setupTypeNumber(test);
        }
        if (this.dataCache === null) {
          this.dataCache = QRCode.createData(this.typeNumber, this.errorCorrectLevel, this.dataList);
        }
        this.mapData(this.dataCache, maskPattern);
      },
      setupPositionProbePattern: function(row, col) {
        for (var r = -1; r <= 7; r++) {
          if (row + r <= -1 || this.moduleCount <= row + r) continue;
          for (var c = -1; c <= 7; c++) {
            if (col + c <= -1 || this.moduleCount <= col + c) continue;
            if (0 <= r && r <= 6 && (c === 0 || c === 6) || 0 <= c && c <= 6 && (r === 0 || r === 6) || 2 <= r && r <= 4 && 2 <= c && c <= 4) {
              this.modules[row + r][col + c] = true;
            } else {
              this.modules[row + r][col + c] = false;
            }
          }
        }
      },
      getBestMaskPattern: function() {
        var minLostPoint = 0;
        var pattern = 0;
        for (var i = 0; i < 8; i++) {
          this.makeImpl(true, i);
          var lostPoint = QRUtil.getLostPoint(this);
          if (i === 0 || minLostPoint > lostPoint) {
            minLostPoint = lostPoint;
            pattern = i;
          }
        }
        return pattern;
      },
      createMovieClip: function(target_mc, instance_name, depth) {
        var qr_mc = target_mc.createEmptyMovieClip(instance_name, depth);
        var cs = 1;
        this.make();
        for (var row = 0; row < this.modules.length; row++) {
          var y2 = row * cs;
          for (var col = 0; col < this.modules[row].length; col++) {
            var x2 = col * cs;
            var dark = this.modules[row][col];
            if (dark) {
              qr_mc.beginFill(0, 100);
              qr_mc.moveTo(x2, y2);
              qr_mc.lineTo(x2 + cs, y2);
              qr_mc.lineTo(x2 + cs, y2 + cs);
              qr_mc.lineTo(x2, y2 + cs);
              qr_mc.endFill();
            }
          }
        }
        return qr_mc;
      },
      setupTimingPattern: function() {
        for (var r = 8; r < this.moduleCount - 8; r++) {
          if (this.modules[r][6] !== null) {
            continue;
          }
          this.modules[r][6] = r % 2 === 0;
        }
        for (var c = 8; c < this.moduleCount - 8; c++) {
          if (this.modules[6][c] !== null) {
            continue;
          }
          this.modules[6][c] = c % 2 === 0;
        }
      },
      setupPositionAdjustPattern: function() {
        var pos = QRUtil.getPatternPosition(this.typeNumber);
        for (var i = 0; i < pos.length; i++) {
          for (var j2 = 0; j2 < pos.length; j2++) {
            var row = pos[i];
            var col = pos[j2];
            if (this.modules[row][col] !== null) {
              continue;
            }
            for (var r = -2; r <= 2; r++) {
              for (var c = -2; c <= 2; c++) {
                if (Math.abs(r) === 2 || Math.abs(c) === 2 || r === 0 && c === 0) {
                  this.modules[row + r][col + c] = true;
                } else {
                  this.modules[row + r][col + c] = false;
                }
              }
            }
          }
        }
      },
      setupTypeNumber: function(test) {
        var bits = QRUtil.getBCHTypeNumber(this.typeNumber);
        var mod;
        for (var i = 0; i < 18; i++) {
          mod = !test && (bits >> i & 1) === 1;
          this.modules[Math.floor(i / 3)][i % 3 + this.moduleCount - 8 - 3] = mod;
        }
        for (var x2 = 0; x2 < 18; x2++) {
          mod = !test && (bits >> x2 & 1) === 1;
          this.modules[x2 % 3 + this.moduleCount - 8 - 3][Math.floor(x2 / 3)] = mod;
        }
      },
      setupTypeInfo: function(test, maskPattern) {
        var data = this.errorCorrectLevel << 3 | maskPattern;
        var bits = QRUtil.getBCHTypeInfo(data);
        var mod;
        for (var v2 = 0; v2 < 15; v2++) {
          mod = !test && (bits >> v2 & 1) === 1;
          if (v2 < 6) {
            this.modules[v2][8] = mod;
          } else if (v2 < 8) {
            this.modules[v2 + 1][8] = mod;
          } else {
            this.modules[this.moduleCount - 15 + v2][8] = mod;
          }
        }
        for (var h = 0; h < 15; h++) {
          mod = !test && (bits >> h & 1) === 1;
          if (h < 8) {
            this.modules[8][this.moduleCount - h - 1] = mod;
          } else if (h < 9) {
            this.modules[8][15 - h - 1 + 1] = mod;
          } else {
            this.modules[8][15 - h - 1] = mod;
          }
        }
        this.modules[this.moduleCount - 8][8] = !test;
      },
      mapData: function(data, maskPattern) {
        var inc = -1;
        var row = this.moduleCount - 1;
        var bitIndex = 7;
        var byteIndex = 0;
        for (var col = this.moduleCount - 1; col > 0; col -= 2) {
          if (col === 6) col--;
          while (true) {
            for (var c = 0; c < 2; c++) {
              if (this.modules[row][col - c] === null) {
                var dark = false;
                if (byteIndex < data.length) {
                  dark = (data[byteIndex] >>> bitIndex & 1) === 1;
                }
                var mask = QRUtil.getMask(maskPattern, row, col - c);
                if (mask) {
                  dark = !dark;
                }
                this.modules[row][col - c] = dark;
                bitIndex--;
                if (bitIndex === -1) {
                  byteIndex++;
                  bitIndex = 7;
                }
              }
            }
            row += inc;
            if (row < 0 || this.moduleCount <= row) {
              row -= inc;
              inc = -inc;
              break;
            }
          }
        }
      }
    };
    QRCode.PAD0 = 236;
    QRCode.PAD1 = 17;
    QRCode.createData = function(typeNumber, errorCorrectLevel, dataList) {
      var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectLevel);
      var buffer = new QRBitBuffer();
      for (var i = 0; i < dataList.length; i++) {
        var data = dataList[i];
        buffer.put(data.mode, 4);
        buffer.put(data.getLength(), QRUtil.getLengthInBits(data.mode, typeNumber));
        data.write(buffer);
      }
      var totalDataCount = 0;
      for (var x2 = 0; x2 < rsBlocks.length; x2++) {
        totalDataCount += rsBlocks[x2].dataCount;
      }
      if (buffer.getLengthInBits() > totalDataCount * 8) {
        throw new Error("code length overflow. (" + buffer.getLengthInBits() + ">" + totalDataCount * 8 + ")");
      }
      if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
        buffer.put(0, 4);
      }
      while (buffer.getLengthInBits() % 8 !== 0) {
        buffer.putBit(false);
      }
      while (true) {
        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(QRCode.PAD0, 8);
        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(QRCode.PAD1, 8);
      }
      return QRCode.createBytes(buffer, rsBlocks);
    };
    QRCode.createBytes = function(buffer, rsBlocks) {
      var offset = 0;
      var maxDcCount = 0;
      var maxEcCount = 0;
      var dcdata = new Array(rsBlocks.length);
      var ecdata = new Array(rsBlocks.length);
      for (var r = 0; r < rsBlocks.length; r++) {
        var dcCount = rsBlocks[r].dataCount;
        var ecCount = rsBlocks[r].totalCount - dcCount;
        maxDcCount = Math.max(maxDcCount, dcCount);
        maxEcCount = Math.max(maxEcCount, ecCount);
        dcdata[r] = new Array(dcCount);
        for (var i = 0; i < dcdata[r].length; i++) {
          dcdata[r][i] = 255 & buffer.buffer[i + offset];
        }
        offset += dcCount;
        var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
        var rawPoly = new QRPolynomial(dcdata[r], rsPoly.getLength() - 1);
        var modPoly = rawPoly.mod(rsPoly);
        ecdata[r] = new Array(rsPoly.getLength() - 1);
        for (var x2 = 0; x2 < ecdata[r].length; x2++) {
          var modIndex = x2 + modPoly.getLength() - ecdata[r].length;
          ecdata[r][x2] = modIndex >= 0 ? modPoly.get(modIndex) : 0;
        }
      }
      var totalCodeCount = 0;
      for (var y2 = 0; y2 < rsBlocks.length; y2++) {
        totalCodeCount += rsBlocks[y2].totalCount;
      }
      var data = new Array(totalCodeCount);
      var index = 0;
      for (var z2 = 0; z2 < maxDcCount; z2++) {
        for (var s = 0; s < rsBlocks.length; s++) {
          if (z2 < dcdata[s].length) {
            data[index++] = dcdata[s][z2];
          }
        }
      }
      for (var xx = 0; xx < maxEcCount; xx++) {
        for (var t = 0; t < rsBlocks.length; t++) {
          if (xx < ecdata[t].length) {
            data[index++] = ecdata[t][xx];
          }
        }
      }
      return data;
    };
    module2.exports = QRCode;
  }
});

// panel.jsx
var panel_exports = {};
__export(panel_exports, {
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(panel_exports);

// room-tools.jsx
var React3 = __toESM(require("react"), 1);

// vendor/agent-host/lib/hive/room.js
var before = (a, b2) => a.at[0] - b2.at[0] || (a.id < b2.id ? -1 : a.id > b2.id ? 1 : 0);
var STATES = /* @__PURE__ */ new Set(["open", "doing", "need", "done"]);
var RoomLog = class {
  records = /* @__PURE__ */ new Map();
  clock = 0;
  #board;
  constructor(node) {
    this.node = node;
  }
  /** A record as this node would write it now; it counts once `know` has it. */
  draft(body) {
    const at2 = [this.clock + 1, this.node];
    return { id: `${at2[0]}.${at2[1]}.${Math.random().toString(36).slice(2, 6)}`, at: at2, time: Date.now(), ...body };
  }
  know(record) {
    if (this.records.has(record.id)) return false;
    this.records.set(record.id, record);
    this.clock = Math.max(this.clock, record.at[0]);
    this.#board = void 0;
    return true;
  }
  all() {
    return [...this.records.values()].sort(before);
  }
  get about() {
    return this.all().find((record) => record.open)?.open;
  }
  get review() {
    return this.all().findLast((r) => r.by === "you" && r.review)?.review ?? {};
  }
  // Keep old tasks addressable for downloads, but never review them again in a new round.
  currentBoard() {
    if (!this.about?.each) return this.board();
    const start = this.all().findLast((r) => r.start && r.say);
    if (!start) return this.board();
    const ids = new Set(this.all().filter((r) => r.add && before(start, r) < 0).map((r) => r.add.id));
    return new Map([...this.board()].filter(([id]) => ids.has(id)));
  }
  get paused() {
    return this.all().findLast((record) => record.paused !== void 0)?.paused ?? false;
  }
  seats() {
    const seats = /* @__PURE__ */ new Map(), all = this.all();
    for (const { seat } of all) if (seat && !seats.has(seat.id)) seats.set(seat.id, { ...seat });
    for (const { seatMode } of all) {
      if (!seatMode || typeof seatMode.seat !== "string" || typeof seatMode.mode !== "string" || !seatMode.mode) continue;
      const seat = seats.get(seatMode.seat);
      if (seat) seat.mode = seatMode.mode;
    }
    return seats;
  }
  /** Tasks by id, in the order they were added. */
  board() {
    if (this.#board) return this.#board;
    const on2 = /* @__PURE__ */ new Map(), adds = /* @__PURE__ */ new Map();
    for (const record of this.all()) {
      if (record.add && !adds.has(record.add.id)) adds.set(record.add.id, record);
      if (record.on) (on2.get(record.on) ?? on2.set(record.on, []).get(record.on)).push(record);
    }
    const seen = /* @__PURE__ */ new Set();
    const follow = (record) => {
      seen.add(record.id);
      const ways = (on2.get(record.id) ?? []).filter((next) => !seen.has(next.id)).map((next) => ({ next, ...follow(next) }));
      seen.delete(record.id);
      ways.sort((a, b2) => b2.done - a.done || b2.path.length - a.path.length || before(a.next, b2.next));
      const [best] = ways, finishes = ways.flatMap((way) => way.finishes);
      const done = record.change?.state === "done";
      if (done) finishes.push(record);
      return { path: [record, ...best?.path ?? []], done: Number(done || Boolean(best?.done)), finishes };
    };
    this.#board = /* @__PURE__ */ new Map();
    for (const record of adds.values()) {
      const { path, finishes } = follow(record);
      const task = { steps: [], needs: [], state: "open", who: null, step: 0, ...record.add, by: record.by };
      for (const { change, time } of path) {
        if (!change) continue;
        if (change.state === "doing" && change.who !== void 0) task.since = time;
        const { state, ...rest } = change;
        Object.assign(task, rest);
        if (STATES.has(state)) task.state = state;
      }
      task.rev = path.at(-1).id;
      task.time = path.at(-1).time;
      task.others = finishes.filter((step) => !path.includes(step)).map((step) => ({ who: step.by, result: step.change.result }));
      this.#board.set(task.id, task);
    }
    return this.#board;
  }
  /** Tasks nobody has, and that wait for no other. */
  ready() {
    const board = this.board();
    return [...board.values()].filter((task) => task.state === "open" && task.needs.every((id) => board.get(id)?.state === "done"));
  }
};

// model.js
var aid = (id) => {
  const key = id?.split("@")[0];
  return key?.replace(/^acp:(dsh|agy|pi|workbuddy)$/, "$1");
};
var name = (id) => ({ dsh: "DSH", codex: "Codex", claude: "Claude", agy: "Antigravity", pi: "Pi", workbuddy: "WorkBuddy", you: "\u6211" })[aid(id)] || id;
var initialMembers = (local, lead, solo) => solo ? [lead] : [...new Set([...local.filter((id) => ["acp:dsh", "claude", "codex"].includes(id)), lead].filter(Boolean))];
var clock = (t) => new Date(t).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit", hour12: false });
var ago = (t, now = Date.now()) => {
  const m2 = Math.floor((now - t) / 6e4);
  return m2 < 1 ? "\u521A\u521A" : m2 < 60 ? m2 + " \u5206\u949F\u524D" : m2 < 1440 ? Math.floor(m2 / 60) + " \u5C0F\u65F6\u524D" : new Date(t).toLocaleDateString("zh-CN");
};
var pending = (r) => r.tasks.some((t) => t.state === "need") || r.members.some((m2) => m2.waiting || m2.asks.length);
var busy = (r) => !r.paused && (r.members.some((m2) => m2.busy) || r.reviews?.some((x2) => x2.state === "doing"));
var visibleEvents = (r) => {
  const settled = new Set(r.events.filter((e) => e.state === "done").map((e) => e.task));
  return r.events.filter((e) => !e.added && !e.hidden && !(e.state === "doing" && settled.has(e.task)));
};
var activity = (rooms) => rooms.flatMap((r) => visibleEvents(r).map((e) => ({ ...e, room: r.id, roomTitle: rooms.length > 1 ? r.title : null }))).sort((a, b2) => b2.time - a.time);
var holding = (r, id) => r.tasks.find((t) => aid(t.who) === aid(id) && ["doing", "need"].includes(t.state));
function headlineOf(text) {
  if (!text) return "";
  const lines = String(text).replace(/\r/g, "").split("\n");
  let inCode = false;
  for (const raw of lines) {
    const line = raw.trim();
    if (line.startsWith("```")) {
      inCode = !inCode;
      continue;
    }
    if (inCode || !line) continue;
    const clean = line.replace(/^#+\s*/, "").replace(/^[-*+]\s+/, "").replace(/^>\s*/, "").replace(/[`*_~]+/g, "").replace(/\s+/g, " ").trim();
    if (clean) return clean.length > 96 ? clean.slice(0, 95) + "\u2026" : clean;
  }
  return "";
}
function rewind(rooms, head) {
  if (!head) return rooms;
  return rooms.flatMap((r) => {
    const events = r.events.filter((e) => e.time <= head);
    if (!events.length) return [];
    const history = (r.history || []).filter((h) => h.time <= head);
    const log = new RoomLog("replay");
    for (const record of history) log.know(record);
    const submissions = new Map(events.filter((e) => e.submission).map((e) => [e.id, e.submission]));
    const tasks = [...log.currentBoard().values()].map((t) => ({ ...t, result: submissions.get(t.rev) ?? t.result, who: t.who || t.for, state: t.failed ? "failed" : t.state }));
    const members = r.members.map((m2) => ({
      id: m2.id,
      agent: m2.agent,
      device: m2.device,
      host: m2.host,
      asks: [],
      waiting: tasks.some((t) => t.who === m2.id && t.state === "need"),
      busy: !log.paused && tasks.some((t) => t.who === m2.id && t.state === "doing")
    }));
    return [{
      id: r.id,
      title: r.title,
      each: r.each,
      tasks,
      events,
      history,
      members,
      done: !!history.at(-1)?.finished,
      paused: log.paused,
      failed: tasks.filter((t) => t.state === "failed").length,
      updated: Math.max(events.at(-1).time, history.at(-1)?.time || 0)
    }];
  });
}
function openAsks(rooms) {
  const set = /* @__PURE__ */ new Set();
  for (const r of rooms) {
    const asked = /* @__PURE__ */ new Set();
    for (const e of r.events || []) {
      if (e.kind === "say" && e.ask && e.to?.length) for (const t of e.to) asked.add(t);
      else if (e.kind === "say" && e.by) asked.delete(e.by);
    }
    for (const id of asked) set.add(r.id + "\0" + id);
  }
  return set;
}
var scene = (rooms, catalog) => {
  const asks = openAsks(rooms);
  const people = rooms.flatMap((r) => r.members.map((m2) => ({ ...m2, room: r.id, task: holding(r, m2.id), asked: Boolean(m2.busy && !m2.waiting && asks.has(r.id + "\0" + m2.id)) })));
  const local = { label: "\u672C\u673A", cells: [{ id: "you", agent: "you", key: "you" }] };
  const groups = /* @__PURE__ */ new Map([["local", local]]);
  for (const a of catalog.filter((x2) => x2.installed)) {
    const key = a.host || "local";
    if (!groups.has(key)) groups.set(key, { label: a.on || key, cells: [] });
    const group = groups.get(key);
    const all = people.filter((m2) => (m2.host || "local") === key && aid(m2.agent) === aid(a.id));
    const active = all.filter((m2) => m2.busy || m2.waiting);
    const picked = active.length ? active : [all[0] || { id: a.id, agent: a.id }];
    picked.forEach((m2, idx) => group.cells.push({ ...m2, catalogId: a.id, key: key + "/" + aid(a.id) + (idx ? "#" + m2.room : "") }));
  }
  return [...groups.values()];
};
function resolveCell(devices, room, seatId) {
  if (!seatId) return null;
  if (seatId === "you") return "you";
  const cells = devices.flatMap((d) => d.cells);
  const member = room?.members?.find((m2) => m2.id === seatId);
  const host = member?.host || "local";
  const agent = aid(member?.agent || seatId);
  const exact = room && cells.find((c) => c.room === room.id && (c.id === seatId || aid(c.agent) === agent) && (c.host || "local") === host);
  if (exact) return exact.key;
  const sameHost = cells.find((c) => c.agent !== "you" && (c.host || "local") === host && aid(c.agent) === agent);
  if (sameHost) return sameHost.key;
  return cells.find((c) => c.agent !== "you" && aid(c.agent) === agent)?.key || null;
}
function matesOf(rooms, devices, cellKey) {
  const mates = /* @__PURE__ */ new Set();
  if (!cellKey) return mates;
  for (const r of rooms) {
    const keys = /* @__PURE__ */ new Set(["you"]);
    for (const m2 of r.members || []) {
      const k2 = resolveCell(devices, r, m2.id);
      if (k2) keys.add(k2);
    }
    if (keys.has(cellKey)) {
      for (const k2 of keys) if (k2 !== cellKey) mates.add(k2);
    }
  }
  return mates;
}
function mapEvents(rooms, devices) {
  const out = [];
  for (const r of rooms) {
    const cellOf = (id) => resolveCell(devices, r, id);
    const roomKeys = /* @__PURE__ */ new Set(["you"]);
    for (const m2 of r.members || []) {
      const k2 = cellOf(m2.id);
      if (k2) roomKeys.add(k2);
    }
    for (const e of r.events || []) {
      if (e.added || e.hidden) continue;
      const id = r.id + ":" + (e.id ?? e.time);
      if (e.kind === "say") {
        const from = cellOf(e.by);
        if (!from) continue;
        const rawTo = e.to?.length ? e.to.map(cellOf) : [...roomKeys];
        const to = [...new Set(rawTo.filter((k2) => k2 && k2 !== from))];
        out.push({ id, time: e.time || 0, kind: "say", from, to, headline: headlineOf(e.message), ask: !!e.ask, room: r.id });
      } else if (e.kind === "note" && e.to?.length && e.by === e.to[0] && String(e.message || "").startsWith("\u6536\u5230\u8FFD\u52A0\u6C47\u603B\u8BF7\u6C42")) {
        const to = [cellOf(e.to[0])].filter((k2) => k2 && k2 !== "you");
        if (to.length) out.push({ id, time: e.time || 0, kind: "say", from: "you", to, headline: headlineOf(e.message), ask: true, room: r.id });
      } else if (e.kind === "note" && e.state === "done") {
        const from = cellOf(e.by);
        if (!from) continue;
        if (r.each) out.push({ id, time: e.time || 0, kind: "say", from, to: from === "you" ? [] : ["you"], headline: headlineOf(e.submission || e.message), ask: false, room: r.id });
        else out.push({ id, time: e.time || 0, kind: "done", from, to: [], headline: headlineOf(e.message), ask: false, room: r.id });
      } else if (e.kind === "note" && e.message === "\u5B8C\u6210\u6C47\u603B") {
        const from = cellOf(e.by);
        if (from) out.push({ id, time: e.time || 0, kind: "done", from, to: [], headline: headlineOf(e.message), ask: false, room: r.id });
      } else if (e.kind === "note" && e.state === "doing") {
        const from = cellOf(e.by);
        if (from && !r.each) out.push({ id, time: e.time || 0, kind: "claim", from, to: [], headline: headlineOf(e.message), ask: false, room: r.id });
      } else if (e.kind === "note" && e.state === "need") {
        const from = cellOf(e.by);
        if (from) out.push({ id, time: e.time || 0, kind: "need", from, to: [], headline: headlineOf(e.message), ask: false, room: r.id });
      } else if (e.kind === "note" && e.state === "open") {
        const from = cellOf(e.by);
        if (from) out.push({ id, time: e.time || 0, kind: "back", from, to: [], headline: headlineOf(e.message), ask: false, room: r.id });
      } else if (e.kind === "error" || e.state === "failed") {
        const from = cellOf(e.by);
        if (from) out.push({ id, time: e.time || 0, kind: "trouble", from, to: [], headline: headlineOf(e.message), ask: false, room: r.id });
      }
    }
    const meta = /* @__PURE__ */ new Map();
    for (const h of r.history || []) {
      if (h.add) meta.set(h.add.id, { title: h.add.title, who: h.add.for, steps: h.add.steps || [] });
      if (h.change && h.task) {
        const t = meta.get(h.task) || { title: "", steps: [] };
        if (h.change.who) t.who = h.change.who;
        if (h.change.steps) t.steps = h.change.steps;
        meta.set(h.task, t);
        if (typeof h.change.step === "number" && !h.change.state) {
          const from = cellOf(h.by || t.who);
          const label = t.steps?.[h.change.step] || t.title;
          if (from && label) out.push({ id: r.id + ":step:" + h.id, time: h.time || 0, kind: "step", from, to: [], headline: headlineOf(label), ask: false, room: r.id });
        }
      }
    }
  }
  return out.sort((a, b2) => a.time - b2.time);
}

// board.js
var phase = (x2) => ({ done: "\u5DF2\u5B8C\u6210", doing: "\u6C47\u603B\u4E2D", paused: "\u5DF2\u6682\u505C", failed: "\u672A\u6210\u529F", missing: "\u7F3A\u5C11\u6B63\u6587", interrupted: "\u5DF2\u4E2D\u65AD" })[x2.state];
var jobName = (x2) => x2.extra ? "\u8FFD\u52A0\u6C47\u603B" : x2.round ? "\u7B2C " + x2.round + " \u8F6E\u6C47\u603B" : "\u4EFB\u52A1\u6C47\u603B";
var latestReview = (r) => (r.reviews || []).findLast((x2) => x2.round === r.round);
function activeMember(r) {
  const live = latestReview(r);
  return live?.state === "doing" && live.who || r.members.find((m2) => m2.waiting || m2.asks.length)?.id || r.members.find((m2) => m2.busy)?.id || live?.who || r.tasks.find((t) => t.state === "doing")?.who || r.members[0]?.id;
}
function duration(start, end) {
  if (!start || !end) return "";
  const s = Math.max(0, Math.floor((end - start) / 1e3));
  return s < 60 ? s + " \u79D2" : s < 3600 ? Math.floor(s / 60) + " \u5206\u949F" : Math.floor(s / 3600) + " \u5C0F\u65F6 " + Math.floor(s % 3600 / 60) + " \u5206\u949F";
}
function chronicle(events) {
  const out = [];
  for (const e of events) {
    const talk = e.kind === "say", last = out.at(-1);
    if (last && last.talk === talk && e.time - last.end <= 3e5) {
      last.items.push(e);
      last.end = e.time;
    } else out.push({ talk, start: e.time, end: e.time, items: [e], gap: last && e.time - last.end >= 18e5 ? duration(last.end, e.time) : "" });
  }
  return out.reverse();
}
function blockers(r, now) {
  const items = [];
  if (r.paused) items.push("\u5168\u7FA4\u5DF2\u6682\u505C");
  for (const t of r.tasks) {
    if (t.state === "failed") items.push(t.title + " \xB7 \u672A\u63D0\u4EA4");
    if (t.state === "open") for (const id of t.needs || []) {
      const dep = r.tasks.find((x2) => x2.id === id);
      if (dep && dep.state !== "done") items.push(t.title + " \xB7 \u7B49\u5F85\u300C" + dep.title + "\u300D");
    }
  }
  if (!items.length && now - r.updated >= 9e4 && !r.members.some((m2) => m2.busy || m2.waiting || m2.asks.length || m2.offline) && !r.tasks.some((t) => t.state === "need") && r.tasks.some((t) => ["doing", "open"].includes(t.state))) items.push("\u8FD8\u6709\u672A\u5B8C\u6210\u7684\u4EFB\u52A1\uFF0C\u76EE\u524D\u65E0\u4EBA\u5904\u7406");
  return items;
}

// markdown.jsx
var React = __toESM(require("react"), 1);

// node_modules/marked/lib/marked.esm.js
function A() {
  return { async: false, breaks: false, extensions: null, gfm: true, hooks: null, pedantic: false, renderer: null, silent: false, tokenizer: null, walkTokens: null };
}
var R = A();
function j(l3) {
  R = l3;
}
var z = { exec: () => null };
function I(l3) {
  let e = [];
  return (t) => {
    let n = Math.max(0, Math.min(3, t - 1)), s = e[n];
    return s || (s = l3(n), e[n] = s), s;
  };
}
function k(l3, e = "") {
  let t = typeof l3 == "string" ? l3 : l3.source, n = { replace: (s, r) => {
    let i = typeof r == "string" ? r : r.source;
    return i = i.replace(m.caret, "$1"), t = t.replace(s, i), n;
  }, getRegex: () => new RegExp(t, e) };
  return n;
}
var Oe = ((l3 = "") => {
  try {
    return !!new RegExp("(?<=1)(?<!1)" + l3);
  } catch {
    return false;
  }
})();
var m = { codeRemoveIndent: /^(?: {1,4}| {0,3}\t)/gm, outputLinkReplace: /\\([\[\]])/g, indentCodeCompensation: /^(\s+)(?:```)/, beginningSpace: /^\s+/, endingHash: /#$/, startingSpaceChar: /^ /, endingSpaceChar: / $/, nonSpaceChar: /[^ ]/, newLineCharGlobal: /\n/g, tabCharGlobal: /\t/g, multipleSpaceGlobal: /\s+/g, blankLine: /^[ \t]*$/, doubleBlankLine: /\n[ \t]*\n[ \t]*$/, blockquoteStart: /^ {0,3}>/, blockquoteSetextReplace: /\n {0,3}((?:=+|-+) *)(?=\n|$)/g, blockquoteSetextReplace2: /^ {0,3}>[ \t]?/gm, listReplaceNesting: /^ {1,4}(?=( {4})*[^ ])/g, listIsTask: /^\[[ xX]\] +\S/, listReplaceTask: /^\[[ xX]\] +/, listTaskCheckbox: /\[[ xX]\]/, anyLine: /\n.*\n/, hrefBrackets: /^<(.*)>$/, tableDelimiter: /[:|]/, tableAlignChars: /^\||\| *$/g, tableRowBlankLine: /\n[ \t]*$/, tableAlignRight: /^ *-+: *$/, tableAlignCenter: /^ *:-+: *$/, tableAlignLeft: /^ *:-+ *$/, startATag: /^<a /i, endATag: /^<\/a>/i, startPreScriptTag: /^<(pre|code|kbd|script)(\s|>)/i, endPreScriptTag: /^<\/(pre|code|kbd|script)(\s|>)/i, startAngleBracket: /^</, endAngleBracket: />$/, pedanticHrefTitle: /^([^'"]*[^\s])\s+(['"])(.*)\2/, unicodeAlphaNumeric: /[\p{L}\p{N}]/u, escapeTest: /[&<>"']/, escapeReplace: /[&<>"']/g, escapeTestNoEncode: /[<>"']|&(?!(#\d{1,7}|#[Xx][a-fA-F0-9]{1,6}|\w+);)/, escapeReplaceNoEncode: /[<>"']|&(?!(#\d{1,7}|#[Xx][a-fA-F0-9]{1,6}|\w+);)/g, caret: /(^|[^\[])\^/g, percentDecode: /%25/g, findPipe: /\|/g, splitPipe: / \|/, slashPipe: /\\\|/g, carriageReturn: /\r\n|\r/g, spaceLine: /^ +$/gm, notSpaceStart: /^\S*/, endingNewline: /\n$/, listItemRegex: (l3) => new RegExp(`^( {0,3}${l3})((?:[	 ][^\\n]*)?(?:\\n|$))`), nextBulletRegex: I((l3) => new RegExp(`^ {0,${l3}}(?:[*+-]|\\d{1,9}[.)])((?:[ 	][^\\n]*)?(?:\\n|$))`)), hrRegex: I((l3) => new RegExp(`^ {0,${l3}}((?:- *){3,}|(?:_ *){3,}|(?:\\* *){3,})(?:\\n+|$)`)), fencesBeginRegex: I((l3) => new RegExp(`^ {0,${l3}}(?:\`\`\`|~~~)`)), headingBeginRegex: I((l3) => new RegExp(`^ {0,${l3}}#`)), htmlBeginRegex: I((l3) => new RegExp(`^ {0,${l3}}<(?:[a-z].*>|!--)`, "i")), blockquoteBeginRegex: I((l3) => new RegExp(`^ {0,${l3}}>`)) };
var Te = /^(?:[ \t]*(?:\n|$))+/;
var we = /^((?: {4}| {0,3}\t)[^\n]+(?:\n(?:[ \t]*(?:\n|$))*)?)+/;
var ye = /^ {0,3}(`{3,}(?=[^`\n]*(?:\n|$))|~{3,})([^\n]*)(?:\n|$)(?:|([\s\S]*?)(?:\n|$))(?: {0,3}\1[~`]* *(?=\n|$)|$)/;
var q = /^ {0,3}((?:-[\t ]*){3,}|(?:_[ \t]*){3,}|(?:\*[ \t]*){3,})(?:\n+|$)/;
var Pe = /^ {0,3}(#{1,6})(?=\s|$)(.*)(?:\n+|$)/;
var U = / {0,3}(?:[*+-]|\d{1,9}[.)])/;
var oe = /^(?!bull |blockCode|fences|blockquote|heading|html|table)((?:.|\n(?!\s*?\n|bull |blockCode|fences|blockquote|heading|html|table))+?)\n {0,3}(=+|-+) *(?:\n+|$)/;
var ae = k(oe).replace(/bull/g, U).replace(/blockCode/g, /(?: {4}| {0,3}\t)/).replace(/fences/g, / {0,3}(?:`{3,}|~{3,})/).replace(/blockquote/g, / {0,3}>/).replace(/heading/g, / {0,3}#{1,6}(?:\s|$)/).replace(/html/g, / {0,3}<[^\n>]+>\n/).replace(/\|table/g, "").getRegex();
var Se = k(oe).replace(/bull/g, U).replace(/blockCode/g, /(?: {4}| {0,3}\t)/).replace(/fences/g, / {0,3}(?:`{3,}|~{3,})/).replace(/blockquote/g, / {0,3}>/).replace(/heading/g, / {0,3}#{1,6}(?:\s|$)/).replace(/html/g, / {0,3}<[^\n>]+>\n/).replace(/table/g, / {0,3}\|?(?:[:\- ]*\|)+[\:\- ]*\n/).getRegex();
var K = /^([^\n]+(?:\n(?!hr|heading|lheading|blockquote|fences|list|html|table|[ \t]+\n)[^\n]+)*)/;
var _e = /^[^\n]+/;
var W = /(?!\s*\])(?:\\[\s\S]|[^\[\]\\])+/;
var $e = k(/^ {0,3}\[(label)\]: *(?:\n[ \t]*)?([^<\s][^\s]*|<.*?>)(?:(?: +(?:\n[ \t]*)?| *\n[ \t]*)(title))? *(?:\n+|$)/).replace("label", W).replace("title", /(?:"(?:\\"?|[^"\\])*"|'[^'\n]*(?:\n[^'\n]+)*\n?'|\([^()]*\))/).getRegex();
var Le = k(/^(bull)([ \t][^\n]*?)?(?:\n|$)/).replace(/bull/g, U).getRegex();
var Q = "address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h[1-6]|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|meta|nav|noframes|ol|optgroup|option|p|param|search|section|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul";
var X = /<!--(?:-?>|[\s\S]*?(?:-->|$))/;
var Ee = k("^ {0,3}(?:<(script|pre|style|textarea)[\\s>][\\s\\S]*?(?:</\\1>[^\\n]*\\n*|$)|comment[^\\n]*(\\n+|$)|<\\?[\\s\\S]*?(?:\\?>[^\\n]*\\n*|$)|<![A-Z][\\s\\S]*?(?:>[^\\n]*\\n*|$)|<!\\[CDATA\\[[\\s\\S]*?(?:\\]\\]>[^\\n]*\\n*|$)|</?(tag)(?: +|\\n|/?>)[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$)|<(?!script|pre|style|textarea)([a-z][\\w-]*)(?:attribute)*? */?>(?=[ \\t]*(?:\\n|$))[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$)|</(?!script|pre|style|textarea)[a-z][\\w-]*\\s*>(?=[ \\t]*(?:\\n|$))[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$))", "i").replace("comment", X).replace("tag", Q).replace("attribute", / +[a-zA-Z:_][\w.:-]*(?: *= *"[^"\n]*"| *= *'[^'\n]*'| *= *[^\s"'=<>`]+)?/).getRegex();
var le = (l3) => k(K).replace("hr", q).replace("heading", " {0,3}#{1,6}(?:\\s|$)").replace("|lheading", "").replace("|table", "").replace("blockquote", " {0,3}>").replace("fences", " {0,3}(?:`{3,}(?=[^`\\n]*(?:\\n|$))|~~~)[^\\n]*(?:\\n|$)").replace("list", l3).replace("html", "</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag", Q).getRegex();
var ze = le(/ {0,3}(?:[*+-]|1[.)])[ \t]+[^ \t\n]/);
var Me = le(/ {0,3}(?:[*+-]|\d{1,9}[.)])(?:[ \t]|\n|$)/);
var Ae = k(/^( {0,3}> ?(paragraph|[^\n]*)(?:\n|$))+/).replace("paragraph", Me).getRegex();
var J = { blockquote: Ae, code: we, def: $e, fences: ye, heading: Pe, hr: q, html: Ee, lheading: ae, list: Le, newline: Te, paragraph: ze, table: z, text: _e };
var se = k("^ *([^\\n ].*)\\n {0,3}((?:\\| *)?:?-+:? *(?:\\| *:?-+:? *)*(?:\\| *)?)(?:\\n((?:(?! *\\n|hr|heading|blockquote|code|fences|list|html).*(?:\\n|$))*)\\n*|$)").replace("hr", q).replace("heading", " {0,3}#{1,6}(?:\\s|$)").replace("blockquote", " {0,3}>").replace("code", "(?: {4}| {0,3}	)[^\\n]").replace("fences", " {0,3}(?:`{3,}(?=[^`\\n]*(?:\\n|$))|~~~)[^\\n]*(?:\\n|$)").replace("list", " {0,3}(?:[*+-]|1[.)])[ \\t]").replace("html", "</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag", Q).getRegex();
var Ie = { ...J, lheading: Se, table: se, paragraph: k(K).replace("hr", q).replace("heading", " {0,3}#{1,6}(?:\\s|$)").replace("|lheading", "").replace("table", se).replace("blockquote", " {0,3}>").replace("fences", " {0,3}(?:`{3,}(?=[^`\\n]*(?:\\n|$))|~~~)[^\\n]*(?:\\n|$)").replace("list", " {0,3}(?:[*+-]|1[.)])[ \\t]+[^ \\t\\n]").replace("html", "</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag", Q).getRegex() };
var Ce = { ...J, html: k(`^ *(?:comment *(?:\\n|\\s*$)|<(tag)[\\s\\S]+?</\\1> *(?:\\n{2,}|\\s*$)|<tag(?:"[^"]*"|'[^']*'|\\s[^'"/>\\s]*)*?/?> *(?:\\n{2,}|\\s*$))`).replace("comment", X).replace(/tag/g, "(?!(?:a|em|strong|small|s|cite|q|dfn|abbr|data|time|code|var|samp|kbd|sub|sup|i|b|u|mark|ruby|rt|rp|bdi|bdo|span|br|wbr|ins|del|img)\\b)\\w+(?!:|[^\\w\\s@]*@)\\b").getRegex(), def: /^ *\[([^\]]+)\]: *<?([^\s>]+)>?(?: +(["(][^\n]+[")]))? *(?:\n+|$)/, heading: /^(#{1,6})(.*)(?:\n+|$)/, fences: z, lheading: /^(.+?)\n {0,3}(=+|-+) *(?:\n+|$)/, paragraph: k(K).replace("hr", q).replace("heading", ` *#{1,6} *[^
]`).replace("lheading", ae).replace("|table", "").replace("blockquote", " {0,3}>").replace("|fences", "").replace("|list", "").replace("|html", "").replace("|tag", "").getRegex() };
var Be = /^\\([!"#$%&'()*+,\-./:;<=>?@\[\]\\^_`{|}~])/;
var De = /^(`+)([^`]|[^`][\s\S]*?[^`])\1(?!`)/;
var ue = /^( {2,}|\\)\n(?!\s*$)/;
var qe = /^(`+|[^`])(?:(?= {2,}\n)|[\s\S]*?(?:(?=[\\<!\[`*_]|\b_|$)|[^ ](?= {2,}\n)))/;
var _ = /[\p{P}\p{S}]/u;
var C = /[\s\p{P}\p{S}]/u;
var v = /[^\s\p{P}\p{S}]/u;
var ve = k(/^((?![*_])punctSpace)/, "u").replace(/punctSpace/g, C).getRegex();
var He = /[\p{Pi}\p{Ps}"']/u;
var pe = /(?!~)[\p{P}\p{S}]/u;
var Ze = /(?!~)[\s\p{P}\p{S}]/u;
var Ge = /(?:[^\s\p{P}\p{S}]|~)/u;
var Qe = k(/link|precode-code|html/, "g").replace("link", /\[(?:[^\[\]`]|(?<a>`+)[^`]+\k<a>(?!`))*?\]\((?:\\[\s\S]|[^\\\(\)]|\((?:\\[\s\S]|[^\\\(\)])*\))*\)/).replace("precode-", Oe ? "(?<!`)()" : "(^^|[^`])").replace("code", /(?<b>`+)[^`]+\k<b>(?!`)/).replace("html", /<(?! )[^<>]*?>/).getRegex();
var ce = /^(?:\*+(?:((?!\*)punct)|([^\s*]))?)|^_+(?:((?!_)punct)|([^\s_]))?/;
var Ne = k(ce, "u").replace(/punct/g, _).getRegex();
var je = k(ce, "u").replace(/punct/g, pe).getRegex();
var Fe = /^(?:\*+(?:((?!\*)(?!openQuote)punct)|([^\s*]))?)|^_+(?:((?!_)(?!openQuote)punct)|([^\s_]))?/;
var Ue = k(Fe, "u").replace(/openQuote/g, He).replace(/punct/g, _).getRegex();
var he = "^[^_*]*?__[^_*]*?\\*[^_*]*?(?=__)|[^*]+(?=[^*])|(?!\\*)punct(\\*+)(?=[\\s]|$)|notPunctSpace(\\*+)(?!\\*)(?=punctSpace|$)|(?!\\*)punctSpace(\\*+)(?=notPunctSpace)|[\\s](\\*+)(?!\\*)(?=punct)|(?!\\*)punct(\\*+)(?!\\*)(?=punct)|notPunctSpace(\\*+)(?=notPunctSpace)";
var Ke = k(he, "gu").replace(/notPunctSpace/g, v).replace(/punctSpace/g, C).replace(/punct/g, _).getRegex();
var We = k(he, "gu").replace(/notPunctSpace/g, Ge).replace(/punctSpace/g, Ze).replace(/punct/g, pe).getRegex();
var Xe = "^[^_*]*?__[^_*]*?\\*[^_*]*?(?=__)|[^*]+(?=[^*])|(?!\\*)punct(\\*+)(?=[\\s]|$)|notPunctSpace(\\*+)(?!\\*)(?=punctSpace|$)|(?!\\*)[\\s](\\*+)(?=notPunctSpace)|[\\s](\\*+)(?!\\*)(?=punct)|(?!\\*)punct(\\*+)(?!\\*)(?=punct)|(?:(?!\\*)punct|notPunctSpace)(\\*+)(?!\\*)(?=notPunctSpace)";
var Je = k(Xe, "gu").replace(/notPunctSpace/g, v).replace(/punctSpace/g, C).replace(/punct/g, _).getRegex();
var Ve = k("^[^_*]*?\\*\\*[^_*]*?_[^_*]*?(?=\\*\\*)|[^_]+(?=[^_])|(?!_)punct(_+)(?=[\\s]|$)|notPunctSpace(_+)(?!_)(?=punctSpace|$)|(?!_)punctSpace(_+)(?=notPunctSpace)|[\\s](_+)(?!_)(?=punct)|(?!_)punct(_+)(?!_)(?=punct)", "gu").replace(/notPunctSpace/g, v).replace(/punctSpace/g, C).replace(/punct/g, _).getRegex();
var Ye = "^[^_*]*?\\*\\*[^_*]*?_[^_*]*?(?=\\*\\*)|[^_]+(?=[^_])|(?!_)punct(_+)(?=[\\s]|$)|notPunctSpace(_+)(?!_)(?=punctSpace|$)|(?!_)[\\s](_+)(?=notPunctSpace)|[\\s](_+)(?!_)(?=punct)|(?!_)punct(_+)(?!_)(?=punct)|(?:(?!_)punct|notPunctSpace)(_+)(?!_)(?=notPunctSpace)";
var et = k(Ye, "gu").replace(/notPunctSpace/g, v).replace(/punctSpace/g, C).replace(/punct/g, _).getRegex();
var tt = k(/^~~?(?:((?!~)punct)|[^\s~])/, "u").replace(/punct/g, _).getRegex();
var nt = "^[^~]+(?=[^~])|(?!~)punct(~~?)(?=[\\s]|$)|notPunctSpace(~~?)(?!~)(?=punctSpace|$)|(?!~)punctSpace(~~?)(?=notPunctSpace)|[\\s](~~?)(?!~)(?=punct)|(?!~)punct(~~?)(?!~)(?=punct)|notPunctSpace(~~?)(?=notPunctSpace)";
var rt = k(nt, "gu").replace(/notPunctSpace/g, v).replace(/punctSpace/g, C).replace(/punct/g, _).getRegex();
var st = k(/\\(punct)/, "gu").replace(/punct/g, _).getRegex();
var it = k(/^<(scheme:[^\s\x00-\x1f<>]*|email)>/).replace("scheme", /[a-zA-Z][a-zA-Z0-9+.-]{1,31}/).replace("email", /[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+(@)[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+(?![-_])/).getRegex();
var ot = k(X).replace("(?:-->|$)", "-->").getRegex();
var at = k("^comment|^</[a-zA-Z][\\w:-]*\\s*>|^<[a-zA-Z][\\w-]*(?:attribute)*?\\s*/?>|^<\\?[\\s\\S]*?\\?>|^<![a-zA-Z]+\\s[\\s\\S]*?>|^<!\\[CDATA\\[[\\s\\S]*?\\]\\]>").replace("comment", ot).replace("attribute", /\s+[a-zA-Z:_][\w.:-]*(?:\s*=\s*"[^"]*"|\s*=\s*'[^']*'|\s*=\s*[^\s"'=<>`]+)?/).getRegex();
var G = /(?:\[(?:\\[\s\S]|[^\[\]\\])*\]|\\[\s\S]|`+(?!`)[^`]*?`+(?!`)|``+(?=\])|[^\[\]\\`])*?/;
var lt = k(/^!?\[(label)\]\(\s*(href)(?:(?:[ \t]+(?:\n[ \t]*)?|\n[ \t]*)(title))?\s*\)/).replace("label", G).replace("href", /<(?:\\.|[^\n<>\\])+>|[^ \t\n\x00-\x1f]+|(?=\))/).replace("title", /"(?:\\"?|[^"\\])*"|'(?:\\'?|[^'\\])*'|\((?:\\\)?|[^)\\])*\)/).getRegex();
var ke = k(/^!?\[(label)\]\[(ref)\]/).replace("label", G).replace("ref", W).getRegex();
var de = k(/^!?\[(ref)\](?:\[\])?/).replace("ref", W).getRegex();
var ut = k("reflink|nolink(?!\\()", "g").replace("reflink", ke).replace("nolink", de).getRegex();
var ie = /[hH][tT][tT][pP][sS]?|[fF][tT][pP]/;
var V = { _backpedal: z, anyPunctuation: st, autolink: it, blockSkip: Qe, br: ue, code: De, del: z, delLDelim: z, delRDelim: z, emStrongLDelim: Ne, emStrongRDelimAst: Ke, emStrongRDelimUnd: Ve, escape: Be, link: lt, nolink: de, punctuation: ve, reflink: ke, reflinkSearch: ut, tag: at, text: qe, url: z };
var pt = { ...V, emStrongLDelim: Ue, emStrongRDelimAst: Je, emStrongRDelimUnd: et, link: k(/^!?\[(label)\]\((.*?)\)/).replace("label", G).getRegex(), reflink: k(/^!?\[(label)\]\s*\[([^\]]*)\]/).replace("label", G).getRegex() };
var F = { ...V, emStrongRDelimAst: We, emStrongLDelim: je, delLDelim: tt, delRDelim: rt, url: k(/^((?:protocol):\/\/|www\.)(?:[a-zA-Z0-9\-]+\.?)+[^\s<]*|^email/).replace("protocol", ie).replace("email", /[A-Za-z0-9._+-]+(@)[a-zA-Z0-9-_]+(?:\.[a-zA-Z0-9-_]*[a-zA-Z0-9])+(?![-_])/).getRegex(), _backpedal: /(?:[^?!.,:;*_'"~()&]+|\([^)]*\)|&(?![a-zA-Z0-9]+;$)|[?!.,:;*_'"~)]+(?!$))+/, del: /^(~~?)(?=[^\s~])((?:\\[\s\S]|[^\\])*?(?:\\[\s\S]|[^\s~\\]))\1(?=[^~]|$)/, text: k(/^(`+|~+|[^`~])(?:(?=[`~])|(?= {2,}\n)|(?=[a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-]+@)|[\s\S]*?(?:(?=[\\<!\[`*~_]|\b_|protocol:\/\/|www\.|$)|[^ ](?= {2,}\n)|[^a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-](?=[a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-]+@)))/).replace("protocol", ie).getRegex() };
var ct = { ...F, br: k(ue).replace("{2,}", "*").getRegex(), text: k(F.text).replace("\\b_", "\\b_| {2,}\\n").replace(/\{2,\}/g, "*").getRegex() };
var H = { normal: J, gfm: Ie, pedantic: Ce };
var B = { normal: V, gfm: F, breaks: ct, pedantic: pt };
var ht = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
var ge = (l3) => ht[l3];
function T(l3, e) {
  if (e) {
    if (m.escapeTest.test(l3)) return l3.replace(m.escapeReplace, ge);
  } else if (m.escapeTestNoEncode.test(l3)) return l3.replace(m.escapeReplaceNoEncode, ge);
  return l3;
}
function Y(l3) {
  try {
    l3 = encodeURI(l3).replace(m.percentDecode, "%");
  } catch {
    return null;
  }
  return l3;
}
function ee(l3, e) {
  let t = l3.replace(m.findPipe, (r, i, o) => {
    let u = false, a = i;
    for (; --a >= 0 && o[a] === "\\"; ) u = !u;
    return u ? "|" : " |";
  }), n = t.split(m.splitPipe), s = 0;
  if (n[0].trim() || n.shift(), n.length > 0 && !n.at(-1)?.trim() && n.pop(), e) if (n.length > e) n.splice(e);
  else for (; n.length < e; ) n.push("");
  for (; s < n.length; s++) n[s] = n[s].trim().replace(m.slashPipe, "|");
  return n;
}
function $(l3, e, t) {
  let n = l3.length;
  if (n === 0) return "";
  let s = 0;
  for (; s < n; ) {
    let r = l3.charAt(n - s - 1);
    if (r === e && !t) s++;
    else if (r !== e && t) s++;
    else break;
  }
  return l3.slice(0, n - s);
}
function te(l3) {
  let e = l3.split(`
`), t = e.length - 1;
  for (; t >= 0 && m.blankLine.test(e[t]); ) t--;
  return e.length - t <= 2 ? l3 : e.slice(0, t + 1).join(`
`);
}
function fe(l3, e) {
  if (l3.indexOf(e[1]) === -1) return -1;
  let t = 0;
  for (let n = 0; n < l3.length; n++) if (l3[n] === "\\") n++;
  else if (l3[n] === e[0]) t++;
  else if (l3[n] === e[1] && (t--, t < 0)) return n;
  return t > 0 ? -2 : -1;
}
function me(l3, e = 0) {
  let t = e, n = "";
  for (let s of l3) if (s === "	") {
    let r = 4 - t % 4;
    n += " ".repeat(r), t += r;
  } else n += s, t++;
  return n;
}
function xe(l3, e, t, n, s) {
  let r = e.href, i = e.title || null, o = l3[1].replace(s.other.outputLinkReplace, "$1"), u = l3[0].charAt(0) === "!";
  n.state.inLink = true;
  let a = n.state.linkEmitted, p = n.state.inRawBlock;
  n.state.linkEmitted = false;
  let c = n.inlineTokens(o), h = n.state.linkEmitted;
  if (n.state.linkEmitted = a, n.state.inLink = false, !u) {
    if (h) {
      n.state.inRawBlock = p;
      return;
    }
    n.state.linkEmitted = true;
  }
  return { type: u ? "image" : "link", raw: t, href: r, title: i, text: o, tokens: c };
}
function kt(l3, e, t) {
  let n = l3.match(t.other.indentCodeCompensation);
  if (n === null) return e;
  let s = n[1];
  return e.split(`
`).map((r) => {
    let i = r.match(t.other.beginningSpace);
    if (i === null) return r;
    let [o] = i;
    return o.length >= s.length ? r.slice(s.length) : r;
  }).join(`
`);
}
var y = class {
  options;
  rules;
  lexer;
  constructor(e) {
    this.options = e || R;
  }
  space(e) {
    let t = this.rules.block.newline.exec(e);
    if (t && t[0].length > 0) return { type: "space", raw: t[0] };
  }
  code(e) {
    let t = this.rules.block.code.exec(e);
    if (t) {
      let n = this.options.pedantic ? t[0] : te(t[0]), s = n.replace(this.rules.other.codeRemoveIndent, "");
      return { type: "code", raw: n, codeBlockStyle: "indented", text: s };
    }
  }
  fences(e) {
    let t = this.rules.block.fences.exec(e);
    if (t) {
      let n = t[0], s = kt(n, t[3] || "", this.rules);
      return { type: "code", raw: n, lang: t[2] ? t[2].trim().replace(this.rules.inline.anyPunctuation, "$1") : t[2], text: s };
    }
  }
  heading(e) {
    let t = this.rules.block.heading.exec(e);
    if (t) {
      let n = t[2].trim();
      if (this.rules.other.endingHash.test(n)) {
        let s = $(n, "#");
        (this.options.pedantic || !s || this.rules.other.endingSpaceChar.test(s)) && (n = s.trim());
      }
      return { type: "heading", raw: $(t[0], `
`), depth: t[1].length, text: n, tokens: this.lexer.inline(n) };
    }
  }
  hr(e) {
    let t = this.rules.block.hr.exec(e);
    if (t) return { type: "hr", raw: $(t[0], `
`) };
  }
  blockquote(e) {
    let t = this.rules.block.blockquote.exec(e);
    if (t) {
      let n = $(t[0], `
`).split(`
`), s = "", r = "", i = [];
      for (; n.length > 0; ) {
        let o = false, u = [], a;
        for (a = 0; a < n.length; a++) if (this.rules.other.blockquoteStart.test(n[a])) u.push(n[a]), o = true;
        else if (!o) u.push(n[a]);
        else break;
        n = n.slice(a);
        let p = u.join(`
`), c = p.replace(this.rules.other.blockquoteSetextReplace, `
    $1`).replace(this.rules.other.blockquoteSetextReplace2, "");
        s = s ? `${s}
${p}` : p, r = r ? `${r}
${c}` : c;
        let h = this.lexer.state.top;
        if (this.lexer.state.top = true, this.lexer.blockTokens(c, i, true), this.lexer.state.top = h, n.length === 0) break;
        let d = i.at(-1);
        if (d?.type === "code") break;
        if (d?.type === "blockquote") {
          let O = d, g = n.join(`
`), w = O.raw + `
` + g.replace(this.rules.other.blockquoteSetextReplace2, ""), E = this.blockquote(w);
          i[i.length - 1] = E, s = `${s}
${g}`, r = r.substring(0, r.length - O.text.length) + E.text;
          break;
        } else if (d?.type === "list") {
          let O = d, g = O.raw + `
` + n.join(`
`), w = this.list(g);
          i[i.length - 1] = w, s = s.substring(0, s.length - d.raw.length) + w.raw, r = r.substring(0, r.length - O.raw.length) + w.raw, n = g.substring(i.at(-1).raw.length).split(`
`);
          continue;
        }
      }
      return { type: "blockquote", raw: s, tokens: i, text: r };
    }
  }
  list(e) {
    let t = this.rules.block.list.exec(e);
    if (t) {
      let n = t[1].trim(), s = n.length > 1, r = { type: "list", raw: "", ordered: s, start: s ? +n.slice(0, -1) : "", loose: false, items: [] };
      n = s ? `\\d{1,9}\\${n.slice(-1)}` : `\\${n}`, this.options.pedantic && (n = s ? n : "[*+-]");
      let i = this.rules.other.listItemRegex(n), o = false;
      for (; e; ) {
        let a = false, p = "", c = "";
        if (!(t = i.exec(e)) || this.rules.block.hr.test(e)) break;
        p = t[0], e = e.substring(p.length);
        let h = me(t[2].split(`
`, 1)[0], t[1].length), d = e.split(`
`, 1)[0], O = !h.trim(), g = 0;
        if (this.options.pedantic ? (g = 2, c = h.trimStart()) : O ? g = t[1].length + 1 : (g = h.search(this.rules.other.nonSpaceChar), g = g > 4 ? 1 : g, c = h.slice(g), g += t[1].length), O && this.rules.other.blankLine.test(d) && (p += d + `
`, e = e.substring(d.length + 1), a = true), !a) {
          let w = this.rules.other.nextBulletRegex(g), E = this.rules.other.hrRegex(g), ne = this.rules.other.fencesBeginRegex(g), re = this.rules.other.headingBeginRegex(g), be = this.rules.other.htmlBeginRegex(g), Re = this.rules.other.blockquoteBeginRegex(g);
          for (; e; ) {
            let N = e.split(`
`, 1)[0], D;
            if (d = N, this.options.pedantic ? (d = d.replace(this.rules.other.listReplaceNesting, "  "), D = d) : D = d.replace(this.rules.other.tabCharGlobal, "    "), ne.test(d) || re.test(d) || be.test(d) || Re.test(d) || w.test(d) || E.test(d)) break;
            if (D.search(this.rules.other.nonSpaceChar) >= g || !d.trim()) c += `
` + D.slice(g);
            else {
              if (O || h.replace(this.rules.other.tabCharGlobal, "    ").search(this.rules.other.nonSpaceChar) >= 4 || ne.test(h) || re.test(h) || E.test(h)) break;
              c += `
` + d;
            }
            O = !d.trim(), p += N + `
`, e = e.substring(N.length + 1), h = D.slice(g);
          }
        }
        r.loose || (o ? r.loose = true : this.rules.other.doubleBlankLine.test(p) && (o = true)), r.items.push({ type: "list_item", raw: p, task: !!this.options.gfm && this.rules.other.listIsTask.test(c), loose: false, text: c, tokens: [] }), r.raw += p;
      }
      let u = r.items.at(-1);
      if (u) u.raw = u.raw.trimEnd(), u.text = u.text.trimEnd();
      else return;
      r.raw = r.raw.trimEnd();
      for (let a of r.items) if (this.lexer.state.top = false, a.tokens = this.lexer.blockTokens(a.text, []), !r.loose) {
        let p = a.tokens.filter((h) => h.type === "space"), c = p.length > 0 && p.some((h) => this.rules.other.anyLine.test(h.raw));
        r.loose = c;
      }
      for (let a of r.items) {
        let p = a.tokens[0];
        if (a.task && (p?.type === "text" || p?.type === "paragraph")) {
          a.text = a.text.replace(this.rules.other.listReplaceTask, ""), p.raw = p.raw.replace(this.rules.other.listReplaceTask, ""), p.text = p.text.replace(this.rules.other.listReplaceTask, "");
          for (let h = this.lexer.inlineQueue.length - 1; h >= 0; h--) if (this.rules.other.listIsTask.test(this.lexer.inlineQueue[h].src)) {
            this.lexer.inlineQueue[h].src = this.lexer.inlineQueue[h].src.replace(this.rules.other.listReplaceTask, "");
            break;
          }
          let c = this.rules.other.listTaskCheckbox.exec(a.raw);
          if (c) {
            let h = { type: "checkbox", raw: c[0] + " ", checked: c[0] !== "[ ]" };
            a.checked = h.checked, r.loose ? a.tokens[0] && ["paragraph", "text"].includes(a.tokens[0].type) && "tokens" in a.tokens[0] && a.tokens[0].tokens ? (a.tokens[0].raw = h.raw + a.tokens[0].raw, a.tokens[0].text = h.raw + a.tokens[0].text, a.tokens[0].tokens.unshift(h)) : a.tokens.unshift({ type: "paragraph", raw: h.raw, text: h.raw, tokens: [h] }) : a.tokens.unshift(h);
          }
        } else a.task && (a.task = false);
      }
      if (r.loose) for (let a of r.items) {
        a.loose = true;
        for (let p of a.tokens) p.type === "text" && (p.type = "paragraph");
      }
      return r;
    }
  }
  html(e) {
    let t = this.rules.block.html.exec(e);
    if (t) {
      let n = te(t[0]);
      return { type: "html", block: true, raw: n, pre: t[1] === "pre" || t[1] === "script" || t[1] === "style", text: n };
    }
  }
  def(e) {
    let t = this.rules.block.def.exec(e);
    if (t) {
      let n = t[1].toLowerCase().replace(this.rules.other.multipleSpaceGlobal, " "), s = t[2] ? t[2].replace(this.rules.other.hrefBrackets, "$1").replace(this.rules.inline.anyPunctuation, "$1") : "", r = t[3] ? t[3].substring(1, t[3].length - 1).replace(this.rules.inline.anyPunctuation, "$1") : t[3];
      return { type: "def", tag: n, raw: $(t[0], `
`), href: s, title: r };
    }
  }
  table(e) {
    let t = this.rules.block.table.exec(e);
    if (!t || !this.rules.other.tableDelimiter.test(t[2])) return;
    let n = ee(t[1]), s = t[2].replace(this.rules.other.tableAlignChars, "").split("|"), r = t[3]?.trim() ? t[3].replace(this.rules.other.tableRowBlankLine, "").split(`
`) : [], i = { type: "table", raw: $(t[0], `
`), header: [], align: [], rows: [] };
    if (n.length === s.length) {
      for (let o of s) this.rules.other.tableAlignRight.test(o) ? i.align.push("right") : this.rules.other.tableAlignCenter.test(o) ? i.align.push("center") : this.rules.other.tableAlignLeft.test(o) ? i.align.push("left") : i.align.push(null);
      for (let o = 0; o < n.length; o++) i.header.push({ text: n[o], tokens: this.lexer.inline(n[o]), header: true, align: i.align[o] });
      for (let o of r) i.rows.push(ee(o, i.header.length).map((u, a) => ({ text: u, tokens: this.lexer.inline(u), header: false, align: i.align[a] })));
      return i;
    }
  }
  lheading(e) {
    let t = this.rules.block.lheading.exec(e);
    if (t) {
      let n = t[1].trim();
      return { type: "heading", raw: $(t[0], `
`), depth: t[2].charAt(0) === "=" ? 1 : 2, text: n, tokens: this.lexer.inline(n) };
    }
  }
  paragraph(e) {
    let t = this.rules.block.paragraph.exec(e);
    if (t) {
      let n = t[1].charAt(t[1].length - 1) === `
` ? t[1].slice(0, -1) : t[1];
      return { type: "paragraph", raw: t[0], text: n, tokens: this.lexer.inline(n) };
    }
  }
  text(e) {
    let t = this.rules.block.text.exec(e);
    if (t) return { type: "text", raw: t[0], text: t[0], tokens: this.lexer.inline(t[0]) };
  }
  escape(e) {
    let t = this.rules.inline.escape.exec(e);
    if (t) return { type: "escape", raw: t[0], text: t[1] };
  }
  tag(e) {
    let t = this.rules.inline.tag.exec(e);
    if (t) return !this.lexer.state.inLink && this.rules.other.startATag.test(t[0]) ? this.lexer.state.inLink = true : this.lexer.state.inLink && this.rules.other.endATag.test(t[0]) && (this.lexer.state.inLink = false), !this.lexer.state.inRawBlock && this.rules.other.startPreScriptTag.test(t[0]) ? this.lexer.state.inRawBlock = true : this.lexer.state.inRawBlock && this.rules.other.endPreScriptTag.test(t[0]) && (this.lexer.state.inRawBlock = false), { type: "html", raw: t[0], inLink: this.lexer.state.inLink, inRawBlock: this.lexer.state.inRawBlock, block: false, text: t[0] };
  }
  link(e) {
    let t = this.rules.inline.link.exec(e);
    if (t) {
      let n = t[2].trim();
      if (!this.options.pedantic && this.rules.other.startAngleBracket.test(n)) {
        if (!this.rules.other.endAngleBracket.test(n)) return;
        let i = $(n.slice(0, -1), "\\");
        if ((n.length - i.length) % 2 === 0) return;
      } else {
        let i = fe(t[2], "()");
        if (i === -2) return;
        if (i > -1) {
          let u = (t[0].indexOf("!") === 0 ? 5 : 4) + t[1].length + i;
          t[2] = t[2].substring(0, i), t[0] = t[0].substring(0, u).trim(), t[3] = "";
        }
      }
      let s = t[2], r = "";
      if (this.options.pedantic) {
        let i = this.rules.other.pedanticHrefTitle.exec(s);
        i && (s = i[1], r = i[3]);
      } else r = t[3] ? t[3].slice(1, -1) : "";
      return s = s.trim(), this.rules.other.startAngleBracket.test(s) && (this.options.pedantic && !this.rules.other.endAngleBracket.test(n) ? s = s.slice(1) : s = s.slice(1, -1)), xe(t, { href: s && s.replace(this.rules.inline.anyPunctuation, "$1"), title: r && r.replace(this.rules.inline.anyPunctuation, "$1") }, t[0], this.lexer, this.rules);
    }
  }
  reflink(e, t) {
    let n;
    if ((n = this.rules.inline.reflink.exec(e)) || (n = this.rules.inline.nolink.exec(e))) {
      let s = (n[2] || n[1]).replace(this.rules.other.multipleSpaceGlobal, " "), r = t[s.toLowerCase()];
      if (!r) {
        let i = n[0].charAt(0);
        return { type: "text", raw: i, text: i };
      }
      return xe(n, r, n[0], this.lexer, this.rules);
    }
  }
  emStrong(e, t, n = "") {
    let s = this.rules.inline.emStrongLDelim.exec(e);
    if (!s || !s[1] && !s[2] && !s[3] && !s[4] || s[4] && n.match(this.rules.other.unicodeAlphaNumeric)) return;
    if (!(s[1] || s[3] || "") || !n || this.rules.inline.punctuation.exec(n)) {
      let i = [...s[0]].length - 1, o, u, a = i, p = 0, c = s[0][0], h = n === c, d = c === "*" ? this.rules.inline.emStrongRDelimAst : this.rules.inline.emStrongRDelimUnd;
      for (d.lastIndex = 0, t = t.slice(-1 * e.length + i); (s = d.exec(t)) !== null; ) {
        if (o = s[1] || s[2] || s[3] || s[4] || s[5] || s[6], !o) continue;
        if (u = [...o].length, s[3] || s[4]) {
          a += u;
          continue;
        } else if (s[5] || s[6]) {
          if (i % 3 && !((i + u) % 3)) {
            p += u;
            continue;
          }
          if (h) break;
        }
        if (a -= u, a > 0) continue;
        u = Math.min(u, u + a + p);
        let O = [...s[0]][0].length, g = e.slice(0, i + s.index + O + u);
        if (Math.min(i, u) % 2) {
          let E = g.slice(1, -1);
          return { type: "em", raw: g, text: E, tokens: this.lexer.inlineTokens(E) };
        }
        let w = g.slice(2, -2);
        return { type: "strong", raw: g, text: w, tokens: this.lexer.inlineTokens(w) };
      }
    }
  }
  codespan(e) {
    let t = this.rules.inline.code.exec(e);
    if (t) {
      let n = t[2].replace(this.rules.other.newLineCharGlobal, " "), s = this.rules.other.nonSpaceChar.test(n), r = this.rules.other.startingSpaceChar.test(n) && this.rules.other.endingSpaceChar.test(n);
      return s && r && (n = n.substring(1, n.length - 1)), { type: "codespan", raw: t[0], text: n };
    }
  }
  br(e) {
    let t = this.rules.inline.br.exec(e);
    if (t) return { type: "br", raw: t[0] };
  }
  del(e, t, n = "") {
    let s = this.rules.inline.delLDelim.exec(e);
    if (!s) return;
    if (!(s[1] || "") || !n || this.rules.inline.punctuation.exec(n)) {
      let i = [...s[0]].length - 1, o, u, a = i, p = this.rules.inline.delRDelim;
      for (p.lastIndex = 0, t = t.slice(-1 * e.length + i); (s = p.exec(t)) !== null; ) {
        if (o = s[1] || s[2] || s[3] || s[4] || s[5] || s[6], !o || (u = [...o].length, u !== i)) continue;
        if (s[3] || s[4]) {
          a += u;
          continue;
        }
        if (a -= u, a > 0) continue;
        u = Math.min(u, u + a);
        let c = [...s[0]][0].length, h = e.slice(0, i + s.index + c + u), d = h.slice(i, -i);
        return { type: "del", raw: h, text: d, tokens: this.lexer.inlineTokens(d) };
      }
    }
  }
  autolink(e) {
    let t = this.rules.inline.autolink.exec(e);
    if (t) {
      let n, s;
      return t[2] === "@" ? (n = t[1], s = "mailto:" + n) : (n = t[1], s = n), { type: "link", raw: t[0], text: n, href: s, tokens: [{ type: "text", raw: n, text: n }] };
    }
  }
  url(e) {
    let t;
    if (t = this.rules.inline.url.exec(e)) {
      let n, s;
      if (t[2] === "@") n = t[0], s = "mailto:" + n;
      else {
        let r;
        do
          r = t[0], t[0] = this.rules.inline._backpedal.exec(t[0])?.[0] ?? "";
        while (r !== t[0]);
        n = t[0], t[1] === "www." ? s = "http://" + t[0] : s = t[0];
      }
      return { type: "link", raw: t[0], text: n, href: s, tokens: [{ type: "text", raw: n, text: n }] };
    }
  }
  inlineText(e) {
    let t = this.rules.inline.text.exec(e);
    if (t) {
      let n = this.lexer.state.inRawBlock;
      return { type: "text", raw: t[0], text: t[0], escaped: n };
    }
  }
};
var x = class l {
  tokens;
  options;
  state;
  inlineQueue;
  tokenizer;
  constructor(e) {
    this.tokens = [], this.tokens.links = /* @__PURE__ */ Object.create(null), this.options = e || R, this.options.tokenizer = this.options.tokenizer || new y(), this.tokenizer = this.options.tokenizer, this.tokenizer.options = this.options, this.tokenizer.lexer = this, this.inlineQueue = [], this.state = { inLink: false, inRawBlock: false, linkEmitted: false, top: true };
    let t = { other: m, block: H.normal, inline: B.normal };
    this.options.pedantic ? (t.block = H.pedantic, t.inline = B.pedantic) : this.options.gfm && (t.block = H.gfm, this.options.breaks ? t.inline = B.breaks : t.inline = B.gfm), this.tokenizer.rules = t;
  }
  static get rules() {
    return { block: H, inline: B };
  }
  static lex(e, t) {
    return new l(t).lex(e);
  }
  static lexInline(e, t) {
    return new l(t).inlineTokens(e);
  }
  lex(e) {
    e = e.replace(m.carriageReturn, `
`), this.blockTokens(e, this.tokens);
    for (let t = 0; t < this.inlineQueue.length; t++) {
      let n = this.inlineQueue[t];
      this.inlineTokens(n.src, n.tokens);
    }
    return this.inlineQueue = [], this.tokens;
  }
  blockTokens(e, t = [], n = false) {
    this.tokenizer.lexer = this, this.options.pedantic && (e = e.replace(m.tabCharGlobal, "    ").replace(m.spaceLine, ""));
    let s = 1 / 0;
    for (; e; ) {
      if (e.length < s) s = e.length;
      else {
        this.infiniteLoopError(e.charCodeAt(0));
        break;
      }
      let r;
      if (this.options.extensions?.block?.some((o) => (r = o.call({ lexer: this }, e, t)) ? (e = e.substring(r.raw.length), t.push(r), true) : false)) continue;
      if (r = this.tokenizer.space(e)) {
        e = e.substring(r.raw.length);
        let o = t.at(-1);
        r.raw.length === 1 && o !== void 0 ? o.raw += `
` : t.push(r);
        continue;
      }
      if (r = this.tokenizer.code(e)) {
        e = e.substring(r.raw.length);
        let o = t.at(-1);
        o?.type === "paragraph" || o?.type === "text" ? (o.raw += (o.raw.endsWith(`
`) ? "" : `
`) + r.raw, o.text += `
` + r.text, this.inlineQueue.at(-1).src = o.text) : t.push(r);
        continue;
      }
      if (r = this.tokenizer.fences(e)) {
        e = e.substring(r.raw.length), t.push(r);
        continue;
      }
      if (r = this.tokenizer.heading(e)) {
        e = e.substring(r.raw.length), t.push(r);
        continue;
      }
      if (r = this.tokenizer.hr(e)) {
        e = e.substring(r.raw.length), t.push(r);
        continue;
      }
      if (r = this.tokenizer.blockquote(e)) {
        e = e.substring(r.raw.length), t.push(r);
        continue;
      }
      if (r = this.tokenizer.list(e)) {
        e = e.substring(r.raw.length), t.push(r);
        continue;
      }
      if (r = this.tokenizer.html(e)) {
        e = e.substring(r.raw.length), t.push(r);
        continue;
      }
      if (r = this.tokenizer.def(e)) {
        e = e.substring(r.raw.length);
        let o = t.at(-1);
        o?.type === "paragraph" || o?.type === "text" ? (o.raw += (o.raw.endsWith(`
`) ? "" : `
`) + r.raw, o.text += `
` + r.raw, this.inlineQueue.at(-1).src = o.text) : this.tokens.links[r.tag] || (this.tokens.links[r.tag] = { href: r.href, title: r.title }, t.push(r));
        continue;
      }
      if (r = this.tokenizer.table(e)) {
        e = e.substring(r.raw.length), t.push(r);
        continue;
      }
      if (r = this.tokenizer.lheading(e)) {
        e = e.substring(r.raw.length), t.push(r);
        continue;
      }
      let i = e;
      if (this.options.extensions?.startBlock) {
        let o = 1 / 0, u = e.slice(1), a;
        this.options.extensions.startBlock.forEach((p) => {
          a = p.call({ lexer: this }, u), typeof a == "number" && a >= 0 && (o = Math.min(o, a));
        }), o < 1 / 0 && o >= 0 && (i = e.substring(0, o + 1));
      }
      if (this.state.top && (r = this.tokenizer.paragraph(i))) {
        let o = t.at(-1);
        n && o?.type === "paragraph" ? (o.raw += (o.raw.endsWith(`
`) ? "" : `
`) + r.raw, o.text += `
` + r.text, this.inlineQueue.pop(), this.inlineQueue.at(-1).src = o.text) : t.push(r), n = i.length !== e.length, e = e.substring(r.raw.length);
        continue;
      }
      if (r = this.tokenizer.text(e)) {
        e = e.substring(r.raw.length);
        let o = t.at(-1);
        o?.type === "text" ? (o.raw += (o.raw.endsWith(`
`) ? "" : `
`) + r.raw, o.text += `
` + r.text, this.inlineQueue.pop(), this.inlineQueue.at(-1).src = o.text) : t.push(r);
        continue;
      }
      if (e) {
        this.infiniteLoopError(e.charCodeAt(0));
        break;
      }
    }
    return this.state.top = true, t;
  }
  inline(e, t = []) {
    return this.inlineQueue.push({ src: e, tokens: t }), t;
  }
  linkInText(e) {
    if (!e.includes("[")) return false;
    let t = this.tokenizer.rules.inline.link;
    for (let n of e.matchAll(this.tokenizer.rules.inline.blockSkip)) if (t.test(n[0]) && e.charAt(n.index - 1) !== "!") return true;
    for (let n of e.matchAll(this.tokenizer.rules.inline.reflinkSearch)) {
      let s = n[0], r = s.lastIndexOf("[");
      if (!(s.charAt(0) === "!" || !Object.hasOwn(this.tokens.links, s.slice(r + 1, -1))) && !(r > 1 && this.linkInText(s.slice(1, r - 1)))) return true;
    }
    return false;
  }
  inlineTokens(e, t = []) {
    this.tokenizer.lexer = this;
    let n = e;
    if (this.tokens.links && e.includes("[")) {
      let o = this.tokenizer.rules.inline.reflinkSearch, u = (a) => {
        let p = a.lastIndexOf("[");
        if (!Object.hasOwn(this.tokens.links, a.slice(p + 1, -1))) return a;
        if (p > 1 && a.charAt(0) !== "!") {
          let c = a.slice(1, p - 1);
          if (this.linkInText(c)) return "[" + c.replace(o, u) + "][" + "a".repeat(a.length - p - 2) + "]";
        }
        return "[" + "a".repeat(a.length - 2) + "]";
      };
      n = n.replace(o, u);
    }
    n = n.replace(this.tokenizer.rules.inline.anyPunctuation, (o) => "+".repeat(o.length)), n = n.replace(this.tokenizer.rules.inline.blockSkip, (o, u, a) => {
      let p = a ? a.length : 0;
      return o.slice(0, p) + "[" + "a".repeat(o.length - p - 2) + "]";
    }), n = this.options.hooks?.emStrongMask?.call({ lexer: this }, n) ?? n;
    let s = false, r = "", i = 1 / 0;
    for (; e; ) {
      if (e.length < i) i = e.length;
      else {
        this.infiniteLoopError(e.charCodeAt(0));
        break;
      }
      s || (r = ""), s = false;
      let o;
      if (this.options.extensions?.inline?.some((a) => (o = a.call({ lexer: this }, e, t)) ? (e = e.substring(o.raw.length), t.push(o), true) : false)) continue;
      if (o = this.tokenizer.escape(e)) {
        e = e.substring(o.raw.length), t.push(o);
        continue;
      }
      if (o = this.tokenizer.tag(e)) {
        e = e.substring(o.raw.length), t.push(o);
        continue;
      }
      if (o = this.tokenizer.link(e)) {
        e = e.substring(o.raw.length), t.push(o);
        continue;
      }
      if (o = this.tokenizer.reflink(e, this.tokens.links)) {
        e = e.substring(o.raw.length);
        let a = t.at(-1);
        o.type === "text" && a?.type === "text" ? (a.raw += o.raw, a.text += o.text) : t.push(o);
        continue;
      }
      if (o = this.tokenizer.emStrong(e, n, r)) {
        e = e.substring(o.raw.length), t.push(o);
        continue;
      }
      if (o = this.tokenizer.codespan(e)) {
        e = e.substring(o.raw.length), t.push(o);
        continue;
      }
      if (o = this.tokenizer.br(e)) {
        e = e.substring(o.raw.length), t.push(o);
        continue;
      }
      if (o = this.tokenizer.del(e, n, r)) {
        e = e.substring(o.raw.length), t.push(o);
        continue;
      }
      if (o = this.tokenizer.autolink(e)) {
        e = e.substring(o.raw.length), t.push(o);
        continue;
      }
      if (!this.state.inLink && (o = this.tokenizer.url(e))) {
        e = e.substring(o.raw.length), t.push(o);
        continue;
      }
      let u = e;
      if (this.options.extensions?.startInline) {
        let a = 1 / 0, p = e.slice(1), c;
        this.options.extensions.startInline.forEach((h) => {
          c = h.call({ lexer: this }, p), typeof c == "number" && c >= 0 && (a = Math.min(a, c));
        }), a < 1 / 0 && a >= 0 && (u = e.substring(0, a + 1));
      }
      if (o = this.tokenizer.inlineText(u)) {
        e = e.substring(o.raw.length), o.raw.slice(-1) !== "_" && (r = o.raw.slice(-1)), s = true;
        let a = t.at(-1);
        a?.type === "text" ? (a.raw += o.raw, a.text += o.text) : t.push(o);
        continue;
      }
      if (e) {
        this.infiniteLoopError(e.charCodeAt(0));
        break;
      }
    }
    return t;
  }
  infiniteLoopError(e) {
    let t = "Infinite loop on byte: " + e;
    if (this.options.silent) console.error(t);
    else throw new Error(t);
  }
};
var P = class {
  options;
  parser;
  constructor(e) {
    this.options = e || R;
  }
  space(e) {
    return "";
  }
  code({ text: e, lang: t, escaped: n }) {
    let s = (t || "").match(m.notSpaceStart)?.[0], r = e.replace(m.endingNewline, "") + `
`;
    return s ? '<pre><code class="language-' + T(s) + '">' + (n ? r : T(r, true)) + `</code></pre>
` : "<pre><code>" + (n ? r : T(r, true)) + `</code></pre>
`;
  }
  blockquote({ tokens: e }) {
    return `<blockquote>
${this.parser.parse(e)}</blockquote>
`;
  }
  html({ text: e }) {
    return e;
  }
  def(e) {
    return "";
  }
  heading({ tokens: e, depth: t }) {
    return `<h${t}>${this.parser.parseInline(e)}</h${t}>
`;
  }
  hr(e) {
    return `<hr>
`;
  }
  list(e) {
    let t = e.ordered, n = e.start, s = "";
    for (let o = 0; o < e.items.length; o++) {
      let u = e.items[o];
      s += this.listitem(u);
    }
    let r = t ? "ol" : "ul", i = t && n !== 1 ? ' start="' + n + '"' : "";
    return "<" + r + i + `>
` + s + "</" + r + `>
`;
  }
  listitem(e) {
    return `<li>${this.parser.parse(e.tokens)}</li>
`;
  }
  checkbox({ checked: e }) {
    return "<input " + (e ? 'checked="" ' : "") + 'disabled="" type="checkbox"> ';
  }
  paragraph({ tokens: e }) {
    return `<p>${this.parser.parseInline(e)}</p>
`;
  }
  table(e) {
    let t = "", n = "";
    for (let r = 0; r < e.header.length; r++) n += this.tablecell(e.header[r]);
    t += this.tablerow({ text: n });
    let s = "";
    for (let r = 0; r < e.rows.length; r++) {
      let i = e.rows[r];
      n = "";
      for (let o = 0; o < i.length; o++) n += this.tablecell(i[o]);
      s += this.tablerow({ text: n });
    }
    return s && (s = `<tbody>${s}</tbody>`), `<table>
<thead>
` + t + `</thead>
` + s + `</table>
`;
  }
  tablerow({ text: e }) {
    return `<tr>
${e}</tr>
`;
  }
  tablecell(e) {
    let t = this.parser.parseInline(e.tokens), n = e.header ? "th" : "td";
    return (e.align ? `<${n} align="${e.align}">` : `<${n}>`) + t + `</${n}>
`;
  }
  strong({ tokens: e }) {
    return `<strong>${this.parser.parseInline(e)}</strong>`;
  }
  em({ tokens: e }) {
    return `<em>${this.parser.parseInline(e)}</em>`;
  }
  codespan({ text: e }) {
    return `<code>${T(e, true)}</code>`;
  }
  br(e) {
    return "<br>";
  }
  del({ tokens: e }) {
    return `<del>${this.parser.parseInline(e)}</del>`;
  }
  link({ href: e, title: t, tokens: n }) {
    let s = this.parser.parseInline(n), r = Y(e);
    if (r === null) return s;
    e = r;
    let i = '<a href="' + e + '"';
    return t && (i += ' title="' + T(t) + '"'), i += ">" + s + "</a>", i;
  }
  image({ href: e, title: t, text: n, tokens: s }) {
    s && (n = this.parser.parseInline(s, this.parser.textRenderer));
    let r = Y(e);
    if (r === null) return T(n);
    e = r;
    let i = `<img src="${e}" alt="${T(n)}"`;
    return t && (i += ` title="${T(t)}"`), i += ">", i;
  }
  text(e) {
    return "tokens" in e && e.tokens ? this.parser.parseInline(e.tokens) : "escaped" in e && e.escaped ? e.text : T(e.text);
  }
};
var L = class {
  strong({ text: e }) {
    return e;
  }
  em({ text: e }) {
    return e;
  }
  codespan({ text: e }) {
    return e;
  }
  del({ text: e }) {
    return e;
  }
  html({ text: e }) {
    return e;
  }
  text({ text: e }) {
    return e;
  }
  link({ text: e }) {
    return "" + e;
  }
  image({ text: e }) {
    return "" + e;
  }
  br() {
    return "";
  }
  checkbox({ raw: e }) {
    return e;
  }
};
var b = class l2 {
  options;
  renderer;
  textRenderer;
  constructor(e) {
    this.options = e || R, this.options.renderer = this.options.renderer || new P(), this.renderer = this.options.renderer, this.renderer.options = this.options, this.renderer.parser = this, this.textRenderer = new L();
  }
  static parse(e, t) {
    return new l2(t).parse(e);
  }
  static parseInline(e, t) {
    return new l2(t).parseInline(e);
  }
  parse(e) {
    this.renderer.parser = this;
    let t = "";
    for (let n = 0; n < e.length; n++) {
      let s = e[n];
      if (this.options.extensions?.renderers?.[s.type]) {
        let i = s, o = this.options.extensions.renderers[i.type].call({ parser: this }, i);
        if (o !== false || !["space", "hr", "heading", "code", "table", "blockquote", "list", "checkbox", "html", "def", "paragraph", "text"].includes(i.type)) {
          t += o || "";
          continue;
        }
      }
      let r = s;
      switch (r.type) {
        case "space": {
          t += this.renderer.space(r);
          break;
        }
        case "hr": {
          t += this.renderer.hr(r);
          break;
        }
        case "heading": {
          t += this.renderer.heading(r);
          break;
        }
        case "code": {
          t += this.renderer.code(r);
          break;
        }
        case "table": {
          t += this.renderer.table(r);
          break;
        }
        case "blockquote": {
          t += this.renderer.blockquote(r);
          break;
        }
        case "list": {
          t += this.renderer.list(r);
          break;
        }
        case "checkbox": {
          t += this.renderer.checkbox(r);
          break;
        }
        case "html": {
          t += this.renderer.html(r);
          break;
        }
        case "def": {
          t += this.renderer.def(r);
          break;
        }
        case "paragraph": {
          t += this.renderer.paragraph(r);
          break;
        }
        case "text": {
          t += this.renderer.text(r);
          break;
        }
        default: {
          let i = 'Token with "' + r.type + '" type was not found.';
          if (this.options.silent) return console.error(i), "";
          throw new Error(i);
        }
      }
    }
    return t;
  }
  parseInline(e, t = this.renderer) {
    this.renderer.parser = this;
    let n = "";
    for (let s = 0; s < e.length; s++) {
      let r = e[s];
      if (this.options.extensions?.renderers?.[r.type]) {
        let o = this.options.extensions.renderers[r.type].call({ parser: this }, r);
        if (o !== false || !["escape", "html", "link", "image", "checkbox", "strong", "em", "codespan", "br", "del", "text"].includes(r.type)) {
          n += o || "";
          continue;
        }
      }
      let i = r;
      switch (i.type) {
        case "escape": {
          n += t.text(i);
          break;
        }
        case "html": {
          n += t.html(i);
          break;
        }
        case "link": {
          n += t.link(i);
          break;
        }
        case "image": {
          n += t.image(i);
          break;
        }
        case "checkbox": {
          n += t.checkbox(i);
          break;
        }
        case "strong": {
          n += t.strong(i);
          break;
        }
        case "em": {
          n += t.em(i);
          break;
        }
        case "codespan": {
          n += t.codespan(i);
          break;
        }
        case "br": {
          n += t.br(i);
          break;
        }
        case "del": {
          n += t.del(i);
          break;
        }
        case "text": {
          n += t.text(i);
          break;
        }
        default: {
          let o = 'Token with "' + i.type + '" type was not found.';
          if (this.options.silent) return console.error(o), "";
          throw new Error(o);
        }
      }
    }
    return n;
  }
};
var S = class {
  options;
  block;
  constructor(e) {
    this.options = e || R;
  }
  static passThroughHooks = /* @__PURE__ */ new Set(["preprocess", "postprocess", "processAllTokens", "emStrongMask"]);
  static passThroughHooksRespectAsync = /* @__PURE__ */ new Set(["preprocess", "postprocess", "processAllTokens"]);
  preprocess(e) {
    return e;
  }
  postprocess(e) {
    return e;
  }
  processAllTokens(e) {
    return e;
  }
  emStrongMask(e) {
    return e;
  }
  provideLexer(e = this.block) {
    return e ? x.lex : x.lexInline;
  }
  provideParser(e = this.block) {
    return e ? b.parse : b.parseInline;
  }
};
var Z = class {
  defaults = A();
  options = this.setOptions;
  parse = this.parseMarkdown(true);
  parseInline = this.parseMarkdown(false);
  Parser = b;
  Renderer = P;
  TextRenderer = L;
  Lexer = x;
  Tokenizer = y;
  Hooks = S;
  constructor(...e) {
    this.use(...e);
  }
  walkTokens(e, t) {
    let n = [];
    for (let s of e) switch (n = n.concat(t.call(this, s)), s.type) {
      case "table": {
        let r = s;
        for (let i of r.header) n = n.concat(this.walkTokens(i.tokens, t));
        for (let i of r.rows) for (let o of i) n = n.concat(this.walkTokens(o.tokens, t));
        break;
      }
      case "list": {
        let r = s;
        n = n.concat(this.walkTokens(r.items, t));
        break;
      }
      default: {
        let r = s;
        this.defaults.extensions?.childTokens?.[r.type] ? this.defaults.extensions.childTokens[r.type].forEach((i) => {
          let o = r[i].flat(1 / 0);
          n = n.concat(this.walkTokens(o, t));
        }) : r.tokens && (n = n.concat(this.walkTokens(r.tokens, t)));
      }
    }
    return n;
  }
  use(...e) {
    let t = this.defaults.extensions || { renderers: {}, childTokens: {} };
    return e.forEach((n) => {
      let s = { ...n };
      if (s.async = this.defaults.async || s.async || false, n.extensions && (n.extensions.forEach((r) => {
        if (!r.name) throw new Error("extension name required");
        if ("renderer" in r) {
          let i = t.renderers[r.name];
          i ? t.renderers[r.name] = function(...o) {
            let u = r.renderer.apply(this, o);
            return u === false && (u = i.apply(this, o)), u;
          } : t.renderers[r.name] = r.renderer;
        }
        if ("tokenizer" in r) {
          if (!r.level || r.level !== "block" && r.level !== "inline") throw new Error("extension level must be 'block' or 'inline'");
          let i = t[r.level];
          i ? i.unshift(r.tokenizer) : t[r.level] = [r.tokenizer], r.start && (r.level === "block" ? t.startBlock ? t.startBlock.push(r.start) : t.startBlock = [r.start] : r.level === "inline" && (t.startInline ? t.startInline.push(r.start) : t.startInline = [r.start]));
        }
        "childTokens" in r && r.childTokens && (t.childTokens[r.name] = r.childTokens);
      }), s.extensions = t), n.renderer) {
        let r = this.defaults.renderer || new P(this.defaults);
        for (let i in n.renderer) {
          if (!(i in r)) throw new Error(`renderer '${i}' does not exist`);
          if (["options", "parser"].includes(i)) continue;
          let o = i, u = n.renderer[o], a = r[o];
          r[o] = (...p) => {
            let c = u.apply(r, p);
            return c === false && (c = a.apply(r, p)), c || "";
          };
        }
        s.renderer = r;
      }
      if (n.tokenizer) {
        let r = this.defaults.tokenizer || new y(this.defaults);
        for (let i in n.tokenizer) {
          if (!(i in r)) throw new Error(`tokenizer '${i}' does not exist`);
          if (["options", "rules", "lexer"].includes(i)) continue;
          let o = i, u = n.tokenizer[o], a = r[o];
          r[o] = (...p) => {
            let c = u.apply(r, p);
            return c === false && (c = a.apply(r, p)), c;
          };
        }
        s.tokenizer = r;
      }
      if (n.hooks) {
        let r = this.defaults.hooks || new S();
        for (let i in n.hooks) {
          if (!(i in r)) throw new Error(`hook '${i}' does not exist`);
          if (["options", "block"].includes(i)) continue;
          let o = i, u = n.hooks[o], a = r[o];
          S.passThroughHooks.has(i) ? r[o] = (p) => {
            if (this.defaults.async && S.passThroughHooksRespectAsync.has(i)) return (async () => {
              let h = await u.call(r, p);
              return a.call(r, h);
            })();
            let c = u.call(r, p);
            return a.call(r, c);
          } : r[o] = (...p) => {
            if (this.defaults.async) return (async () => {
              let h = await u.apply(r, p);
              return h === false && (h = await a.apply(r, p)), h;
            })();
            let c = u.apply(r, p);
            return c === false && (c = a.apply(r, p)), c;
          };
        }
        s.hooks = r;
      }
      if (n.walkTokens) {
        let r = this.defaults.walkTokens, i = n.walkTokens;
        s.walkTokens = function(o) {
          let u = [];
          return u.push(i.call(this, o)), r && (u = u.concat(r.call(this, o))), u;
        };
      }
      this.defaults = { ...this.defaults, ...s };
    }), this;
  }
  setOptions(e) {
    return this.defaults = { ...this.defaults, ...e }, this;
  }
  lexer(e, t) {
    return x.lex(e, t ?? this.defaults);
  }
  parser(e, t) {
    return b.parse(e, t ?? this.defaults);
  }
  parseMarkdown(e) {
    return (n, s) => {
      let r = { ...s }, i = { ...this.defaults, ...r }, o = this.onError(!!i.silent, !!i.async);
      if (this.defaults.async === true && r.async === false) return o(new Error("marked(): The async option was set to true by an extension. Remove async: false from the parse options object to return a Promise."));
      if (typeof n > "u" || n === null) return o(new Error("marked(): input parameter is undefined or null"));
      if (typeof n != "string") return o(new Error("marked(): input parameter is of type " + Object.prototype.toString.call(n) + ", string expected"));
      if (i.hooks && (i.hooks.options = i, i.hooks.block = e), i.async) return (async () => {
        let u = i.hooks ? await i.hooks.preprocess(n) : n, p = await (i.hooks ? await i.hooks.provideLexer(e) : e ? x.lex : x.lexInline)(u, i), c = i.hooks ? await i.hooks.processAllTokens(p) : p;
        i.walkTokens && await Promise.all(this.walkTokens(c, i.walkTokens));
        let d = await (i.hooks ? await i.hooks.provideParser(e) : e ? b.parse : b.parseInline)(c, i);
        return i.hooks ? await i.hooks.postprocess(d) : d;
      })().catch(o);
      try {
        i.hooks && (n = i.hooks.preprocess(n));
        let a = (i.hooks ? i.hooks.provideLexer(e) : e ? x.lex : x.lexInline)(n, i);
        i.hooks && (a = i.hooks.processAllTokens(a)), i.walkTokens && this.walkTokens(a, i.walkTokens);
        let c = (i.hooks ? i.hooks.provideParser(e) : e ? b.parse : b.parseInline)(a, i);
        return i.hooks && (c = i.hooks.postprocess(c)), c;
      } catch (u) {
        return o(u);
      }
    };
  }
  onError(e, t) {
    return (n) => {
      if (n.message += `
Please report this to https://github.com/markedjs/marked.`, e) {
        let s = "<p>An error occurred:</p><pre>" + T(n.message + "", true) + "</pre>";
        return t ? Promise.resolve(s) : s;
      }
      if (t) return Promise.reject(n);
      throw n;
    };
  }
};
var M = new Z();
function f(l3, e) {
  return M.parse(l3, e);
}
f.options = f.setOptions = function(l3) {
  return M.setOptions(l3), f.defaults = M.defaults, j(f.defaults), f;
};
f.getDefaults = A;
f.defaults = R;
function dt(...l3) {
  return M.use(...l3), f.defaults = M.defaults, j(f.defaults), f;
}
f.use = dt;
f.walkTokens = function(l3, e) {
  return M.walkTokens(l3, e);
};
f.parseInline = M.parseInline;
f.Parser = b;
f.parser = b.parse;
f.Renderer = P;
f.TextRenderer = L;
f.Lexer = x;
f.lexer = x.lex;
f.Tokenizer = y;
f.Hooks = S;
f.parse = f;
var nn = f.options;
var rn = f.setOptions;
var sn = f.walkTokens;
var on = f.parseInline;
var ln = b.parse;
var un = x.lex;

// markdown.jsx
function content(tokens) {
  return tokens.map((t, i) => {
    const children = () => t.tokens ? content(t.tokens) : t.text;
    switch (t.type) {
      case "space":
        return null;
      case "heading":
        return React.createElement("h" + Math.min(6, t.depth + 1), { key: i }, children());
      case "paragraph":
        return /* @__PURE__ */ React.createElement("p", { key: i }, children());
      case "strong":
      case "em":
      case "del":
        return React.createElement(t.type, { key: i }, children());
      case "br":
        return /* @__PURE__ */ React.createElement("br", { key: i });
      case "hr":
        return /* @__PURE__ */ React.createElement("hr", { key: i });
      case "blockquote":
        return /* @__PURE__ */ React.createElement("blockquote", { key: i }, children());
      case "code":
        return /* @__PURE__ */ React.createElement("pre", { tabIndex: 0, key: i }, /* @__PURE__ */ React.createElement("code", null, t.text));
      case "codespan":
        return /* @__PURE__ */ React.createElement("code", { key: i }, t.text);
      case "list":
        return React.createElement(
          t.ordered ? "ol" : "ul",
          { key: i, start: t.ordered ? t.start : void 0 },
          t.items.map((item, j2) => /* @__PURE__ */ React.createElement("li", { key: j2 }, item.task ? item.checked ? "\u2611 " : "\u2610 " : null, content(item.tokens)))
        );
      case "table": {
        const row = (cells, Tag) => /* @__PURE__ */ React.createElement(React.Fragment, null, cells.map((c, j2) => /* @__PURE__ */ React.createElement(Tag, { key: j2, style: { textAlign: t.align[j2] || "left" } }, content(c.tokens))));
        return /* @__PURE__ */ React.createElement("div", { className: "go-table", key: i, tabIndex: 0 }, /* @__PURE__ */ React.createElement("table", null, /* @__PURE__ */ React.createElement("thead", null, /* @__PURE__ */ React.createElement("tr", null, row(t.header, "th"))), /* @__PURE__ */ React.createElement("tbody", null, t.rows.map((r, j2) => /* @__PURE__ */ React.createElement("tr", { key: j2 }, row(r, "td"))))));
      }
      case "link":
        return /^https?:\/\//i.test(t.href) ? /* @__PURE__ */ React.createElement("a", { key: i, href: t.href, target: "_blank", rel: "noreferrer noopener" }, children()) : /* @__PURE__ */ React.createElement(React.Fragment, { key: i }, children());
      case "text":
        return /* @__PURE__ */ React.createElement(React.Fragment, { key: i }, children());
      default:
        return t.text ?? t.raw;
    }
  });
}
var Markdown = React.memo(function Markdown2({ text }) {
  try {
    return /* @__PURE__ */ React.createElement("div", { className: "go-md" }, content(f.lexer(text, { gfm: true, breaks: true })));
  } catch {
    return /* @__PURE__ */ React.createElement("div", { className: "pre" }, text);
  }
});

// controls.jsx
var React2 = __toESM(require("react"), 1);
var import_QRCode = __toESM(require_QRCode(), 1);
var { useState, useRef, useMemo } = React2;
var modeTitle = (m2) => ({ "read-only": "\u53EA\u8BFB", auto: "\u81EA\u52A8\u7F16\u8F91", plan: "\u4EC5\u89C4\u5212", default: "\u5DE5\u5177\u9ED8\u8BA4", acceptEdits: "\u5141\u8BB8\u7F16\u8F91", "accept-edits": "\u5141\u8BB8\u7F16\u8F91" })[m2] || m2 || "\u5DE5\u5177\u9ED8\u8BA4";
function Mode({ id, modes = [], value, change, disabled }) {
  if (modes.length < 2) return /* @__PURE__ */ React2.createElement("small", null, modeTitle(value));
  return /* @__PURE__ */ React2.createElement("select", { disabled, value, "aria-label": name(id) + " \u6743\u9650", onChange: (e) => change(e.target.value) }, !modes.includes(value) && /* @__PURE__ */ React2.createElement("option", { disabled: true, value }, modeTitle(value)), modes.map((m2) => /* @__PURE__ */ React2.createElement("option", { key: m2, value: m2 }, modeTitle(m2))));
}
function Member({ m: m2, catalog, save, busy: busy2, apply: apply2 }) {
  const [mode, choose] = useState("");
  const agent = catalog.find((a) => a.id === m2.agent);
  const modes = agent?.modes || [];
  const [draft, edit] = useState(), [ok, done] = useState("");
  const value = m2.selection || agent?.defaults || {};
  const currentChoice = { model: value.model || agent?.options?.model || "", effort: value.effort || "" };
  const locked = busy2 || m2.busy || m2.waiting || !!m2.asks.length;
  const current = m2.mode || modes[0];
  return /* @__PURE__ */ React2.createElement("div", { className: "row wrap go-info" }, /* @__PURE__ */ React2.createElement("b", { className: "grow" }, name(m2.agent), " \xB7 ", m2.device || "\u672C\u673A"), /* @__PURE__ */ React2.createElement("small", null, m2.offline ? "\u79BB\u7EBF" : m2.doing || (m2.busy ? "\u5DE5\u4F5C\u4E2D" : "\u7A7A\u95F2")), !m2.host && /* @__PURE__ */ React2.createElement(Mode, { id: m2.agent, modes, value: mode || current, disabled: busy2, change: choose }), mode && mode !== current && /* @__PURE__ */ React2.createElement("button", { disabled: busy2, className: "chip on", onClick: async () => {
    if (await save(mode)) choose("");
  } }, "\u786E\u8BA4\u66F4\u6539\u6743\u9650"), !m2.host && agent && /* @__PURE__ */ React2.createElement("div", { className: "go-choicebox" }, /* @__PURE__ */ React2.createElement(ModelPicker, { agent, value: draft || currentChoice, member: m2, disabled: locked, change: (v2) => {
    edit(v2);
    done("");
  } }), /* @__PURE__ */ React2.createElement("div", { className: "row wrap" }, /* @__PURE__ */ React2.createElement("small", { className: "grow" }, m2.issue || ok || (locked ? "\u672C\u8F6E\u7ED3\u675F\u540E\u53EF\u5207\u6362" : m2.live ? "\u5F53\u524D\u4F1A\u8BDD" : m2.previous ? "\u4E0A\u6B21\u4F7F\u7528" : "\u4E0B\u6B21\u542F\u52A8\u65F6\u5E94\u7528")), draft && /* @__PURE__ */ React2.createElement(React2.Fragment, null, /* @__PURE__ */ React2.createElement("button", { className: "chip", disabled: busy2, onClick: () => edit() }, "\u53D6\u6D88"), /* @__PURE__ */ React2.createElement("button", { className: "chip on", disabled: locked || !draft.model, onClick: async () => {
    if (await apply2(draft)) {
      edit();
      done(m2.live ? "\u5DF2\u5E94\u7528\u5230\u672C\u4F1A\u8BDD" : "\u5DF2\u4FDD\u5B58\uFF0C\u4E0B\u6B21\u542F\u52A8\u65F6\u5E94\u7528");
    }
  } }, "\u4EC5\u66F4\u6539\u672C\u7FA4")))));
}
function Assign({ t, r, send, busy: busy2 }) {
  const [to, pick] = useState("");
  const choices = r.members.filter((m2) => m2.id !== t.who && !m2.offline);
  if (!choices.length) return null;
  return /* @__PURE__ */ React2.createElement("div", { className: "row wrap" }, /* @__PURE__ */ React2.createElement("select", { value: to, "aria-label": "\u6539\u6D3E\u7ED9", disabled: !!busy2, onChange: (e) => pick(e.target.value) }, /* @__PURE__ */ React2.createElement("option", { value: "" }, "\u9009\u62E9\u6210\u5458"), choices.map((m2) => /* @__PURE__ */ React2.createElement("option", { key: m2.id, value: m2.id }, name(m2.agent), " ", m2.device || ""))), /* @__PURE__ */ React2.createElement("button", { className: "chip on", disabled: !choices.some((c) => c.id === to) || !!busy2, onClick: async () => {
    if (await send("assign", { task: t.id, to })) pick("");
  } }, r.paused ? "\u6539\u6D3E\u5E76\u7EE7\u7EED" : "\u786E\u8BA4\u6307\u6D3E"));
}
function read(f2) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(Error("\u6587\u4EF6\u8BFB\u53D6\u5931\u8D25"));
    reader.onload = () => resolve({ name: f2.name, size: f2.size, mediaType: f2.type || "application/octet-stream", data: reader.result.split(",")[1] });
    reader.readAsDataURL(f2);
  });
}
function Files({ files, set, disabled, loading }) {
  const ref = useRef(), [error, warn] = useState("");
  async function add(e) {
    const input = [...e.target.files];
    e.target.value = "";
    if (!input.length) return;
    const all = [...files, ...input];
    if (all.length > 6 || all.some((f2) => !f2.size || f2.size > 2097152) || all.reduce((a, f2) => a + f2.size, 0) > 2621440) return warn("\u6700\u591A 6 \u4E2A\u975E\u7A7A\u6587\u4EF6\uFF0C\u6BCF\u4E2A\u4E0D\u8D85\u8FC7 2 MiB\uFF0C\u5408\u8BA1\u4E0D\u8D85\u8FC7 2.5 MiB");
    loading(true);
    warn("");
    try {
      set([...files, ...await Promise.all(input.map(read))]);
    } catch {
      warn("\u672A\u80FD\u8BFB\u53D6\u9644\u4EF6\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9");
    } finally {
      loading(false);
    }
  }
  return /* @__PURE__ */ React2.createElement("div", { className: "row wrap go-files" }, /* @__PURE__ */ React2.createElement("input", { hidden: true, ref, type: "file", multiple: true, onChange: add }), /* @__PURE__ */ React2.createElement("button", { className: "chip", disabled, onClick: () => ref.current.click() }, "\uFF0B \u9644\u4EF6"), files.map((f2, i) => /* @__PURE__ */ React2.createElement("button", { key: i, className: "chip cut", title: "\u79FB\u9664 " + f2.name, disabled, onClick: () => {
    set(files.filter((_2, j2) => j2 !== i));
    warn("");
  } }, f2.name, " \xD7")), error && /* @__PURE__ */ React2.createElement("small", { role: "alert", className: "error" }, error));
}
function download(file) {
  const blob = new Blob([Uint8Array.from(atob(file.data), (x2) => x2.charCodeAt(0))], { type: "application/octet-stream" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = file.name.split(/[/\\]/).pop();
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
}
function PairCode({ pair, stop, disabled }) {
  const [reveal, show] = useState(false);
  const { d, n } = useMemo(() => {
    const q2 = new import_QRCode.default(-1, 1);
    q2.addData(pair.link);
    q2.make();
    const n2 = q2.getModuleCount();
    let d2 = "";
    for (let y2 = 0; y2 < n2; y2++) for (let x2 = 0; x2 < n2; x2++) if (q2.isDark(y2, x2)) d2 += "M" + x2 + " " + y2 + "h1v1h-1Z";
    return { n: n2, d: d2 };
  }, [pair.link]);
  return /* @__PURE__ */ React2.createElement("div", { className: "go-pair" }, /* @__PURE__ */ React2.createElement("svg", { "aria-label": "\u4E00\u6B21\u6027\u914D\u5BF9\u4E8C\u7EF4\u7801", width: "232", height: "232", viewBox: "-4 -4 " + (n + 8) + " " + (n + 8), shapeRendering: "crispEdges" }, /* @__PURE__ */ React2.createElement("rect", { x: "-4", y: "-4", width: n + 8, height: n + 8, fill: "white" }), /* @__PURE__ */ React2.createElement("path", { fill: "black", d })), /* @__PURE__ */ React2.createElement("p", null, "\u7528 DSH Go \u626B\u7801\uFF0C\u6216\u5728\u53E6\u4E00\u53F0\u7535\u8111\u4E2D\u7C98\u8D34\u94FE\u63A5\u3002\u4EC5\u9650\u672C\u4EBA\u4F7F\u7528\uFF0C\u6709\u6548\u81F3 ", new Date(pair.expires).toLocaleTimeString(), "\u3002"), /* @__PURE__ */ React2.createElement("div", { className: "row" }, /* @__PURE__ */ React2.createElement("button", { className: "chip", onClick: () => show(!reveal) }, reveal ? "\u9690\u85CF" : "\u67E5\u770B", "\u914D\u5BF9\u94FE\u63A5"), /* @__PURE__ */ React2.createElement("button", { disabled, className: "chip on", onClick: stop }, "\u4F5C\u5E9F\u914D\u5BF9\u7801")), reveal && /* @__PURE__ */ React2.createElement("textarea", { readOnly: true, rows: 4, onFocus: (e) => e.target.select(), value: pair.link }));
}
function Network({ net, act, waiting }) {
  const [checked, check] = useState(false), [pick, select] = useState(""), [link, type] = useState(""), [remove, ask] = useState(null);
  const ip = net.host || pick || net.interfaces[0]?.ip, locked = !!waiting, blocked = locked || !ip || !checked;
  async function run(action, id) {
    if (await act("network", { action, id, ip, confirm: checked, link: action === "join" ? link.trim() : void 0 })) {
      check(false);
      type("");
      ask(null);
    }
  }
  return /* @__PURE__ */ React2.createElement("div", { className: "go-extra scroll" }, /* @__PURE__ */ React2.createElement("h1", null, "\u8BBE\u5907"), /* @__PURE__ */ React2.createElement("div", { className: "row" }, /* @__PURE__ */ React2.createElement("b", { className: "grow" }, "\u8FD9\u53F0 Mac \xB7 ", net.enabled ? net.listening ? "\u5C40\u57DF\u7F51\u5DF2\u5F00\u542F" : "\u5DF2\u542F\u7528\uFF0C\u7B49\u5F85\u8FDE\u63A5" : "\u8DE8\u8BBE\u5907\u8FDE\u63A5\u5DF2\u5173\u95ED"), net.enabled && /* @__PURE__ */ React2.createElement("button", { className: "chip", disabled: locked, onClick: () => run("off") }, "\u5173\u95ED\u8FDE\u63A5")), net.devices.length > 0 && /* @__PURE__ */ React2.createElement("div", { className: "glass" }, net.devices.map((d) => /* @__PURE__ */ React2.createElement("div", { className: "row go-info", key: d.id }, /* @__PURE__ */ React2.createElement("span", { className: "grow" }, d.name, " \xB7 ", d.platform, /* @__PURE__ */ React2.createElement("small", { className: "line" }, d.online ? "\u5728\u7EBF" : "\u79BB\u7EBF", " \xB7 ", d.id.slice(0, 10))), remove === d.id ? /* @__PURE__ */ React2.createElement(React2.Fragment, null, /* @__PURE__ */ React2.createElement("button", { className: "chip", onClick: () => ask(null) }, "\u53D6\u6D88"), /* @__PURE__ */ React2.createElement("button", { disabled: locked, className: "chip on", onClick: () => run("remove", d.id) }, "\u786E\u8BA4\u64A4\u9500\u4FE1\u4EFB")) : /* @__PURE__ */ React2.createElement("button", { className: "chip", onClick: () => ask(d.id) }, "\u79FB\u9664")))), /* @__PURE__ */ React2.createElement("div", { className: "glass" }, /* @__PURE__ */ React2.createElement("h3", null, "\u5728\u540C\u4E00\u5C40\u57DF\u7F51\u914D\u5BF9"), /* @__PURE__ */ React2.createElement("p", null, "\u53D7\u4FE1\u8BBE\u5907\u53EF\u4EE5\u67E5\u770B\u4F1A\u8BDD\u3001\u8C03\u7528\u672C\u673A Agent\u3001\u5BA1\u6279\u5DE5\u5177\u8BF7\u6C42\uFF0C\u5E76\u53EF\u80FD\u8BFB\u5199\u6587\u4EF6\u548C\u6D88\u8017\u989D\u5EA6\u3002\u4EC5\u5728\u53EF\u4FE1\u7F51\u7EDC\u4E0E\u81EA\u5DF1\u7684\u8BBE\u5907\u914D\u5BF9\u3002\u5173\u95ED\u8FDE\u63A5\u4F1A\u65AD\u5F00\u8BBE\u5907\uFF0C\u4FDD\u7559\u4FE1\u4EFB\u8BB0\u5F55\u3002\u91CD\u65B0\u542F\u7528\u65F6\u4F1A\u5C1D\u8BD5\u91CD\u8FDE\u3002"), net.pairing ? /* @__PURE__ */ React2.createElement(PairCode, { key: net.pairing.expires, pair: net.pairing, stop: () => run("cancel"), disabled: locked }) : /* @__PURE__ */ React2.createElement(React2.Fragment, null, net.interfaces.length ? /* @__PURE__ */ React2.createElement("div", { className: "row" }, "\u672C\u673A\u5730\u5740 ", /* @__PURE__ */ React2.createElement("select", { "aria-label": "\u672C\u673A\u5730\u5740", value: ip, disabled: net.enabled || locked, onChange: (e) => {
    select(e.target.value);
    check(false);
  } }, net.interfaces.map((i) => /* @__PURE__ */ React2.createElement("option", { key: i.ip, value: i.ip }, i.name, " \xB7 ", i.ip)))) : /* @__PURE__ */ React2.createElement("p", null, "\u672A\u627E\u5230\u53EF\u7528\u7684\u5C40\u57DF\u7F51 IPv4 \u5730\u5740\u3002\u8BF7\u5148\u8FDE\u63A5\u53EF\u4FE1\u7F51\u7EDC\u3002"), /* @__PURE__ */ React2.createElement("label", { className: "row go-trust" }, /* @__PURE__ */ React2.createElement("input", { type: "checkbox", disabled: locked || !ip, checked, onChange: (e) => check(e.target.checked) }), "\u6211\u4E86\u89E3\u4E0A\u8FF0\u6743\u9650\uFF0C\u5141\u8BB8\u53D7\u4FE1\u8BBE\u5907\u8BBF\u95EE"), /* @__PURE__ */ React2.createElement("div", { className: "row wrap" }, /* @__PURE__ */ React2.createElement("button", { className: "go-action", disabled: blocked, onClick: () => run("pair") }, net.enabled ? "\u751F\u6210\u4E00\u6B21\u6027\u914D\u5BF9\u7801" : "\u5F00\u542F\u5E76\u751F\u6210\u914D\u5BF9\u7801"), !net.enabled && /* @__PURE__ */ React2.createElement("button", { className: "chip", disabled: blocked, onClick: () => run("enable") }, "\u4EC5\u91CD\u8FDE\u53D7\u4FE1\u8BBE\u5907")), /* @__PURE__ */ React2.createElement("h3", null, "\u52A0\u5165\u53E6\u4E00\u53F0\u7535\u8111"), /* @__PURE__ */ React2.createElement("div", { className: "row" }, /* @__PURE__ */ React2.createElement("input", { className: "grow go-path", "aria-label": "\u4E00\u6B21\u6027\u914D\u5BF9\u94FE\u63A5", type: "password", autoComplete: "off", placeholder: "\u7C98\u8D34 dshgo://pair \u94FE\u63A5", value: link, onChange: (e) => type(e.target.value) }), /* @__PURE__ */ React2.createElement("button", { className: "chip on", disabled: blocked || !link.trim(), onClick: () => run("join") }, "\u786E\u8BA4\u52A0\u5165")))), /* @__PURE__ */ React2.createElement("small", null, "\u9000\u51FA DSH \u540E\u8FDE\u63A5\u5173\u95ED\u3002\u4F5C\u5E9F\u914D\u5BF9\u7801\u4E0D\u4F1A\u65AD\u5F00\u5DF2\u8FDE\u63A5\u7684\u8BBE\u5907\u3002\u5173\u95ED\u524D\u8BF7\u5148\u6682\u505C\u9700\u8981\u505C\u6B62\u7684\u4EFB\u52A1\u3002"));
}
function Summary({ r, act }) {
  const lines = r.events.filter((e) => e.kind === "say");
  const done = r.tasks.filter((t) => t.state === "done");
  const need = r.tasks.filter((t) => t.state === "need");
  const files = r.events.flatMap((e) => e.attachments || []);
  return /* @__PURE__ */ React2.createElement("div", { className: "glass go-summary" }, /* @__PURE__ */ React2.createElement("b", null, r.paused ? "\u6682\u505C\u4E2D" : r.failed ? "\u6709\u6210\u5458\u672A\u63D0\u4EA4" : r.done ? "\u5DF2\u590D\u6838" : r.each ? "\u5404\u60F3\u5404\u7684" : "\u5206\u5DE5\u505A"), " \xB7 ", lines.length, " \u6761\u53D1\u8A00 \xB7 \u5B8C\u6210 ", done.length, "/", r.tasks.length, " \u4EF6", r.tasks.filter((t) => t.state === "failed").map((t) => /* @__PURE__ */ React2.createElement("p", { key: t.id, className: "error" }, name(t.who), " \xB7 ", t.result)), need.map((t) => /* @__PURE__ */ React2.createElement("p", { key: t.id }, "\u7B49\u4F60\u51B3\u5B9A \xB7 ", t.question || t.title)), done.map((t) => /* @__PURE__ */ React2.createElement("details", { key: t.id, className: "go-receipt" }, /* @__PURE__ */ React2.createElement("summary", null, name(t.who), " \xB7 \u67E5\u770B\u63D0\u4EA4\u5185\u5BB9"), /* @__PURE__ */ React2.createElement(Markdown, { text: t.result || t.title }))), r.tasks.filter((t) => !t.who && t.state === "open").map((t) => /* @__PURE__ */ React2.createElement("p", { key: t.id }, "\u5F85\u8BA4\u9886 \xB7 ", t.title)), files.map((f2) => /* @__PURE__ */ React2.createElement("button", { className: "chip", key: f2.id, disabled: f2.away, onClick: () => act("file", { room: r.id, file: f2.id }) }, "\u67E5\u770B ", f2.name)));
}
var levels = { off: "\u5173\u95ED", enabled: "\u6A21\u578B\u9ED8\u8BA4", minimal: "\u6700\u5C0F", low: "\u4F4E", medium: "\u4E2D", high: "\u9AD8", xhigh: "\u6781\u9AD8", max: "\u6700\u9AD8", ultra: "\u8D85\u9AD8", persistent: "\u6301\u7EED" };
var levelName = (v2) => levels[v2] || v2 || "\u81EA\u52A8";
var agentName = (id) => id === "claude" ? "Claude Code" : name(id);
var titleOf = (a, id) => a?.options?.models?.find((m2) => m2.id === id)?.label || id || "\u5DE5\u5177\u9ED8\u8BA4";
function modelText(a, choice = a?.defaults, exact = false) {
  if (a?.remote) return "\u7531\u5BF9\u65B9\u8BBE\u5907\u7BA1\u7406";
  const o = a?.options;
  const id = choice?.model || !exact && o?.model || "";
  if (!id) return a?.checking ? "\u6B63\u5728\u8BFB\u53D6\u6A21\u578B\u2026" : "\u5F85\u68C0\u6D4B\u6A21\u578B";
  const effort = choice?.effort || (!exact && id === o?.model ? o.effort : "");
  return titleOf(a, id) + " \xB7 " + levelName(effort);
}
function ModelPicker({ agent: a, value, change, disabled, member }) {
  const opts = a?.options;
  if (!opts) return /* @__PURE__ */ React2.createElement("small", null, a?.checking ? "\u6B63\u5728\u8BFB\u53D6\u6A21\u578B\u2026" : "\u6682\u65E0\u53EF\u7528\u6A21\u578B\uFF0C\u8BF7\u5728 Agent \u91CD\u65B0\u68C0\u6D4B");
  const models = member?.models || opts.models;
  const label = agentName(a.id);
  const id = value.model || opts.model;
  const row = models.find((x2) => x2.id === id);
  const list = member?.live && member.selection?.model === id ? member.levels : row?.levels || opts.levels;
  const auto = member?.live && member.selection?.model === id ? member.selection.effort : id === opts.model ? opts.effort : "";
  return /* @__PURE__ */ React2.createElement("div", { className: "go-choice" }, /* @__PURE__ */ React2.createElement("label", null, "\u6A21\u578B", /* @__PURE__ */ React2.createElement(
    "select",
    {
      "aria-label": label + " \u6A21\u578B",
      title: row?.label || id,
      value: value.model || "",
      disabled: disabled || !models.length,
      onChange: (e) => change({ ...value, model: e.target.value, effort: "" })
    },
    !member && /* @__PURE__ */ React2.createElement("option", { value: "" }, "\u8DDF\u968F\u5DE5\u5177 \xB7 ", titleOf(a, opts.model)),
    member && !value.model && /* @__PURE__ */ React2.createElement("option", { value: "", disabled: true }, "\u9009\u62E9\u6A21\u578B"),
    value.model && !row && /* @__PURE__ */ React2.createElement("option", { value: value.model, disabled: true }, "\u4E0D\u53EF\u7528 \xB7 ", value.model),
    models.map((x2) => /* @__PURE__ */ React2.createElement("option", { key: x2.id, value: x2.id }, x2.label))
  )), /* @__PURE__ */ React2.createElement("label", null, "\u63A8\u7406\u7B49\u7EA7", /* @__PURE__ */ React2.createElement(
    "select",
    {
      "aria-label": label + " \u63A8\u7406\u7B49\u7EA7",
      value: value.effort || "",
      disabled: disabled || !list?.length,
      onChange: (e) => change({ ...value, effort: e.target.value })
    },
    (!member?.live || !value.effort || id !== member.selection.model) && /* @__PURE__ */ React2.createElement("option", { value: "" }, !list?.length ? "\u5DE5\u5177\u672A\u63D0\u4F9B" : member?.live ? "\u6CBF\u7528\u5DE5\u5177\u8BBE\u7F6E" : auto ? "\u81EA\u52A8 \xB7 " + levelName(auto) : "\u81EA\u52A8"),
    value.effort && !list?.some((x2) => x2.id === value.effort) && /* @__PURE__ */ React2.createElement("option", { disabled: true, value: value.effort }, levelName(value.effort)),
    list?.map((x2) => /* @__PURE__ */ React2.createElement("option", { key: x2.id, value: x2.id }, levels[x2.id] || x2.label))
  )));
}
function Defaults({ agent, act, waiting, error }) {
  const [draft, set] = useState(agent.defaults), [ok, saved] = useState(false);
  const update = (d) => {
    set(d);
    saved(false);
  };
  const dirty = ["model", "mode", "effort"].some((k2) => draft[k2] !== agent.defaults[k2]);
  return /* @__PURE__ */ React2.createElement("section", { className: "go-choicecard glass" }, /* @__PURE__ */ React2.createElement("div", { className: "row" }, /* @__PURE__ */ React2.createElement("b", { className: "grow" }, "\u65B0\u4F1A\u8BDD\u9ED8\u8BA4\u8BBE\u7F6E"), /* @__PURE__ */ React2.createElement(Mode, { id: agent.id, modes: agent.modes, value: draft.mode, change: (mode) => update({ ...draft, mode }) })), /* @__PURE__ */ React2.createElement(ModelPicker, { agent, value: draft, change: update, disabled: !!waiting }), /* @__PURE__ */ React2.createElement("div", { className: "row wrap" }, /* @__PURE__ */ React2.createElement("small", { className: "grow" }, ok && !dirty ? "\u5DF2\u4FDD\u5B58 \xB7 \u4EC5\u7528\u4E8E\u65B0\u4F1A\u8BDD" : agent.modelError || "\u53EA\u5F71\u54CD\u8702\u5DE2\u91CC\u7684\u65B0\u4F1A\u8BDD"), /* @__PURE__ */ React2.createElement("button", { className: "chip", disabled: !!waiting || agent.checking, onClick: () => act("models", { agent: agent.id }) }, agent.checking ? "\u68C0\u6D4B\u4E2D\u2026" : "\u5237\u65B0\u6A21\u578B"), /* @__PURE__ */ React2.createElement("button", { className: "chip on", disabled: !!waiting || !dirty, onClick: async () => saved(!!await act("defaults", { agent: agent.id, confirm: true, ...draft })) }, "\u4FDD\u5B58\u9ED8\u8BA4\u8BBE\u7F6E")), error && /* @__PURE__ */ React2.createElement("p", { className: "error" }, error));
}

// room-tools.jsx
var { useState: useState2, useRef: useRef2, useEffect } = React3;
var MemberName = (r, id) => name(r.members.find((m2) => m2.id === id)?.agent || id);
function ReviewLine({ r, x: x2, details }) {
  return /* @__PURE__ */ React3.createElement("button", { "data-review": x2.id, className: "row full go-job " + x2.state, onClick: () => details(x2.who, null, x2.id) }, /* @__PURE__ */ React3.createElement("span", { className: "go-jobmark" }), /* @__PURE__ */ React3.createElement("span", { className: "cut grow" }, MemberName(r, x2.who), " \xB7 ", jobName(x2)), /* @__PURE__ */ React3.createElement("small", null, phase(x2), " \u203A"));
}
function ReviewRecord({ r, x: x2, jump, focus }) {
  const event = r.events.find((e) => e.id === x2.event);
  const sources = x2.source ? [x2.source.question, ...x2.source.replies].map((id) => r.events.find((e) => e.id === id)).filter(Boolean) : r.each ? r.events.filter((e) => e.round === x2.round && (e.start || e.submission)) : [];
  return /* @__PURE__ */ React3.createElement("section", { className: "go-record glass" }, /* @__PURE__ */ React3.createElement("div", { className: "row" }, /* @__PURE__ */ React3.createElement("b", { className: "grow" }, jobName(x2), " \xB7 ", phase(x2)), /* @__PURE__ */ React3.createElement("small", null, clock(x2.time || Date.now()))), x2.source?.focus && /* @__PURE__ */ React3.createElement("p", null, x2.source.focus), !!sources.length && /* @__PURE__ */ React3.createElement("details", null, /* @__PURE__ */ React3.createElement("summary", null, "\u672C\u6B21\u95EE\u9898\u548C ", sources.length - 1, " \u6761\u56DE\u590D"), sources.map((e) => /* @__PURE__ */ React3.createElement("button", { key: e.id, className: "line cut full go-ref", onClick: () => jump(e.id) }, MemberName(r, e.by), " \xB7 ", (e.submission || e.message).slice(0, 110)))), /* @__PURE__ */ React3.createElement("div", { className: "row wrap" }, x2.round === r.round && /* @__PURE__ */ React3.createElement("button", { className: "chip on", onClick: focus }, "\u5B9A\u4F4D\u770B\u677F"), (event || x2.extra) && /* @__PURE__ */ React3.createElement("button", { className: "chip", onClick: () => jump(event?.id || x2.id) }, "\u5B9A\u4F4D\u6D88\u606F")), event && /* @__PURE__ */ React3.createElement(Markdown, { text: event.message }));
}
function RoomDigest({ r, now, locate, openFile }) {
  const [all, more] = useState2(false), [copied, set] = useState2("");
  const entries = chronicle(r.events);
  const held = blockers(r, now);
  const need = r.tasks.filter((t) => t.state === "need").map((t) => t.question || t.title).concat(r.members.flatMap((m2) => m2.asks.map((a) => name(m2.agent) + " \xB7 " + a.title)));
  const outputs = [...r.tasks, ...r.past || []].flatMap((t) => (t.files || []).map((path) => ({ task: t.id, path })));
  const attachments = r.events.flatMap((e) => e.attachments || []);
  const done = r.tasks.filter((t) => t.state === "done");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(r.folder);
      set("\u5DF2\u590D\u5236");
    } catch {
      set("\u8BF7\u624B\u52A8\u590D\u5236");
    }
  };
  return /* @__PURE__ */ React3.createElement("div", { className: "go-form" }, /* @__PURE__ */ React3.createElement("b", null, r.each ? "\u5404\u60F3\u5404\u7684" : "\u5206\u5DE5\u505A", " \xB7 ", r.members.length, " \u4F4D\u6210\u5458"), /* @__PURE__ */ React3.createElement("div", { className: "go-figures" }, [[done.length + "/" + r.tasks.length, "\u672C\u8F6E\u5B8C\u6210"], [r.events.filter((e) => e.kind === "say").length, "\u53D1\u8A00"], [duration(r.created, now), "\u5EFA\u7FA4\u65F6\u957F"]].map(([v2, k2]) => /* @__PURE__ */ React3.createElement("div", { key: k2 }, /* @__PURE__ */ React3.createElement("b", null, v2), /* @__PURE__ */ React3.createElement("small", null, k2)))), need.length > 0 && /* @__PURE__ */ React3.createElement("div", { className: "go-record glass" }, /* @__PURE__ */ React3.createElement("b", { className: "blue" }, "\u7B49\u4F60\u51B3\u5B9A"), need.map((q2, i) => /* @__PURE__ */ React3.createElement("p", { key: i }, q2))), held.length > 0 && /* @__PURE__ */ React3.createElement("div", { className: "go-record glass" }, /* @__PURE__ */ React3.createElement("b", null, "\u53D7\u963B"), held.map((v2, i) => /* @__PURE__ */ React3.createElement("p", { key: i }, v2))), done.length > 0 && /* @__PURE__ */ React3.createElement(React3.Fragment, null, /* @__PURE__ */ React3.createElement("h3", null, "\u5DF2\u5B8C\u6210"), done.map((t) => /* @__PURE__ */ React3.createElement("details", { className: "go-receipt", key: t.id }, /* @__PURE__ */ React3.createElement("summary", null, MemberName(r, t.who), " \xB7 ", t.title), /* @__PURE__ */ React3.createElement(Markdown, { text: t.result || t.title })))), outputs.length + attachments.length > 0 && /* @__PURE__ */ React3.createElement(React3.Fragment, null, /* @__PURE__ */ React3.createElement("h3", null, "\u9644\u4EF6\u548C\u4EA7\u7269"), attachments.map((f2) => /* @__PURE__ */ React3.createElement("button", { className: "go-ref cut", key: f2.id, disabled: f2.away, onClick: () => openFile({ file: f2.id }) }, f2.name, f2.away ? " \xB7 \u4FDD\u5B58\u5728\u5BF9\u65B9\u8BBE\u5907" : "")), outputs.map((f2) => /* @__PURE__ */ React3.createElement("button", { className: "go-ref cut", key: f2.task + f2.path, onClick: () => openFile(f2) }, f2.path))), r.folder && /* @__PURE__ */ React3.createElement("div", { className: "row" }, /* @__PURE__ */ React3.createElement("small", { className: "grow pre" }, r.folder), /* @__PURE__ */ React3.createElement("button", { className: "chip", onClick: copy }, copied || "\u590D\u5236\u76EE\u5F55")), !!entries.length && /* @__PURE__ */ React3.createElement("h3", null, "\u65F6\u95F4\u8109\u7EDC"), (all ? entries : entries.slice(0, 8)).map((g) => /* @__PURE__ */ React3.createElement("div", { className: "go-burst", key: g.items[0].id }, /* @__PURE__ */ React3.createElement("details", null, /* @__PURE__ */ React3.createElement("summary", null, /* @__PURE__ */ React3.createElement("span", { className: g.talk ? "talk" : "" }), new Date(g.start).toLocaleDateString("zh-CN"), " ", clock(g.start), "\u3000", g.talk ? "\u53D1\u8A00" : "\u5DE5\u4F5C", " \xB7 ", g.items.length, " \u6761"), g.items.map((e) => /* @__PURE__ */ React3.createElement("button", { key: e.id, className: "go-ref full line cut", onClick: () => locate(e) }, MemberName(r, e.by), " \xB7 ", e.message))), g.gap && /* @__PURE__ */ React3.createElement("small", null, "\u95F4\u9694 ", g.gap))), entries.length > 8 && /* @__PURE__ */ React3.createElement("button", { className: "chip", onClick: () => more(!all) }, all ? "\u6536\u8D77" : "\u67E5\u770B\u5168\u90E8 " + entries.length + " \u7EC4\u52A8\u6001"));
}
function FilePreview({ file }) {
  const ext = file.name.split(".").pop()?.toLowerCase();
  const image = /^image\/(png|jpeg|gif|webp)$/.test(file.mediaType);
  const text = !image && (file.mediaType?.startsWith("text/") || ["txt", "md", "json", "yaml", "csv", "yml"].includes(ext));
  const raw = text ? new TextDecoder().decode(Uint8Array.from(atob(file.data.slice(0, 128e3)), (c) => c.charCodeAt(0))) : "";
  return /* @__PURE__ */ React3.createElement("div", { className: "go-form" }, image ? /* @__PURE__ */ React3.createElement("img", { className: "go-file-image", alt: file.name, src: "data:" + file.mediaType + ";base64," + file.data }) : text ? ext === "md" ? /* @__PURE__ */ React3.createElement(Markdown, { text: raw }) : /* @__PURE__ */ React3.createElement("pre", { className: "pre" }, raw) : /* @__PURE__ */ React3.createElement("p", null, "\u6B64\u7C7B\u578B\u8BF7\u4E0B\u8F7D\u540E\u67E5\u770B\u3002"), text && file.data.length > 128e3 && /* @__PURE__ */ React3.createElement("small", null, "\u4EC5\u9884\u89C8\u5F00\u5934\uFF0C\u4E0B\u8F7D\u53EF\u67E5\u770B\u5B8C\u6574\u6587\u4EF6\u3002"), /* @__PURE__ */ React3.createElement("button", { className: "go-action", onClick: () => download(file) }, "\u4E0B\u8F7D \xB7 ", Math.ceil(file.size / 1024), " KB"));
}
function useLive(r, now) {
  const ref = useRef2(/* @__PURE__ */ new Map());
  const rows = r.members.filter((m2) => m2.busy || m2.waiting || m2.asks.length || r.reviews?.some((x2) => x2.who === m2.id && x2.state === "doing"));
  const jobs = rows.map((m2) => {
    const last = ref.current.get(m2.id);
    const review = r.reviews?.findLast((x2) => x2.who === m2.id && x2.state === "doing");
    const t = holding(r, m2.id);
    const action = m2.doing || last?.action || "";
    const prev = last?.action && action !== last.action ? [...last.prev, last.action].slice(-2) : last?.prev || [];
    return { m: m2, t, review, prev, action, since: last?.since || review?.time || t?.since || now, changed: action !== last?.action ? now : last?.changed || now };
  }).sort((a, b2) => b2.changed - a.changed);
  useEffect(() => {
    ref.current = new Map(jobs.map((j2) => [j2.m.id, j2]));
  });
  return jobs;
}
function LiveBar({ jobs, expanded, expand, details, now }) {
  const first = jobs[0];
  return /* @__PURE__ */ React3.createElement("div", { className: "lift grow go-doing scroll" }, /* @__PURE__ */ React3.createElement("button", { className: "row full", "aria-expanded": expanded, onClick: () => expand(!expanded) }, /* @__PURE__ */ React3.createElement("b", null, name(first.m.agent)), /* @__PURE__ */ React3.createElement("span", { className: "grow cut" }, first.review ? jobName(first.review) : first.action || first.t?.title || "\u5DE5\u4F5C\u4E2D"), /* @__PURE__ */ React3.createElement("small", null, jobs.length > 1 ? jobs.length + " \u4F4D\u6210\u5458" : duration(first.since, now)), expanded ? "\u2304" : "\u2303"), expanded && jobs.map(({ m: m2, t, review, action, prev, since }) => /* @__PURE__ */ React3.createElement("button", { className: "full go-live", key: m2.id, onClick: () => details(m2.id, review ? null : t?.id, review?.id) }, /* @__PURE__ */ React3.createElement("span", { className: "row" }, /* @__PURE__ */ React3.createElement("b", null, name(m2.agent)), /* @__PURE__ */ React3.createElement("span", { className: "grow cut" }, m2.waiting ? "\u7B49\u4F60\u51B3\u5B9A" : action || t?.title || "\u5DE5\u4F5C\u4E2D"), /* @__PURE__ */ React3.createElement("small", null, duration(since, now), " \u203A")), !!t?.steps?.length && /* @__PURE__ */ React3.createElement("small", { className: "line cut" }, "\u7B2C ", Math.min(t.step + 1, t.steps.length), " / ", t.steps.length, " \u6B65 \xB7 ", t.steps[t.step]), !!prev.length && /* @__PURE__ */ React3.createElement("small", { className: "line cut" }, prev.join(" \u2192 ")))));
}
function Recipient({ r, to, popup, pop, onChoose, icon }) {
  const [dial, show] = useState2(null), [hover, setHover] = useState2(null);
  const press = useRef2({}), root = useRef2();
  const choices = ["", ...r.members.map((m2) => m2.id)];
  const label = (id) => id ? MemberName(r, id) : "\u5927\u5BB6";
  const cancel = () => {
    clearTimeout(press.current.timer);
    show(null);
    setHover(null);
    pop(false);
  };
  useEffect(() => {
    const outside = (e) => {
      if (!root.current?.contains(e.target)) cancel();
    };
    const key = (e) => {
      if (e.key === "Escape") cancel();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", key);
      clearTimeout(press.current.timer);
    };
  }, []);
  function start(e) {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const x2 = e.clientX, y2 = e.clientY;
    const radius = Math.min(210, Math.max(138, choices.length * 23), innerWidth - 162, innerHeight - 96);
    const left = Math.min(innerWidth - radius - 106, Math.max(57, x2)), top = Math.max(radius + 56, y2);
    press.current = { timer: setTimeout(() => {
      press.current.held = true;
      pop(false);
      show(choices.map((id, i) => {
        const angle = Math.PI * i / (2 * (choices.length - 1));
        return { id, x: left + radius * Math.sin(angle), y: top - radius * Math.cos(angle) };
      }));
    }, 360) };
  }
  function move(e) {
    if (!dial || !e.buttons) return;
    const distance = (p) => Math.hypot(e.clientX - p.x, e.clientY - p.y);
    const item = dial.reduce((a, b2) => distance(a) < distance(b2) ? a : b2);
    press.current.target = distance(item) < 48 ? item.id : null;
    setHover(press.current.target);
  }
  const choose = (id) => {
    cancel();
    onChoose(id);
  };
  return /* @__PURE__ */ React3.createElement("div", { ref: root, className: "go-recipient" }, /* @__PURE__ */ React3.createElement(
    "button",
    {
      className: "go-to",
      title: "\u70B9\u51FB\u9009\u62E9\u6536\u4EF6\u4EBA\uFF0C\u957F\u6309\u6ED1\u9009",
      "aria-label": "\u9009\u62E9\u6536\u4EF6\u4EBA",
      "aria-expanded": !!dial || popup,
      onContextMenu: (e) => e.preventDefault(),
      onPointerDown: start,
      onPointerMove: move,
      onPointerCancel: cancel,
      onPointerUp: () => {
        clearTimeout(press.current.timer);
        if (dial && press.current.target != null) choose(press.current.target);
      },
      onClick: (e) => {
        if (!e.detail || !press.current.held) {
          show(null);
          pop(!popup);
        }
      }
    },
    "@",
    to ? label(to) : ""
  ), popup && /* @__PURE__ */ React3.createElement("div", { className: "go-menu lift" }, choices.map((id) => /* @__PURE__ */ React3.createElement("button", { key: id, className: "row", onClick: () => choose(id) }, id && icon(id), label(id)))), dial && /* @__PURE__ */ React3.createElement("div", { className: "go-dial" }, /* @__PURE__ */ React3.createElement("div", { className: "go-dial-mask", onClick: cancel }), dial.map((p) => /* @__PURE__ */ React3.createElement("button", { key: p.id, style: { left: p.x, top: p.y }, className: "lift", "aria-pressed": hover === p.id, onClick: () => choose(p.id) }, p.id ? icon(p.id) : "@", /* @__PURE__ */ React3.createElement("small", null, label(p.id))))));
}

// review.jsx
var React4 = __toESM(require("react"), 1);
var { useState: useState3 } = React4;
function ReviewFields({ members, value, set, manual = false }) {
  return /* @__PURE__ */ React4.createElement(React4.Fragment, null, /* @__PURE__ */ React4.createElement("h3", null, "\u6C47\u603B\u4EBA"), /* @__PURE__ */ React4.createElement("div", { className: "row wrap" }, !manual && /* @__PURE__ */ React4.createElement("button", { className: "chip", "aria-pressed": !value.leader, onClick: () => set({ ...value, leader: "" }) }, "\u81EA\u52A8 \xB7 \u9996\u4F4D\u5728\u7EBF"), members.map((m2) => /* @__PURE__ */ React4.createElement("button", { key: m2.id, className: "chip", disabled: m2.offline, "aria-pressed": value.leader === m2.id, onClick: () => set({ ...value, leader: m2.id }) }, m2.label || name(m2.agent), m2.device ? " \xB7 " + m2.device : ""))), /* @__PURE__ */ React4.createElement("h3", null, "\u6C47\u603B\u8981\u6C42 ", /* @__PURE__ */ React4.createElement("small", null, "\u53EF\u9009")), /* @__PURE__ */ React4.createElement("textarea", { "aria-label": "\u6C47\u603B\u8981\u6C42", rows: 2, maxLength: 600, placeholder: "\u9ED8\u8BA4\u6BD4\u8F83\u5171\u8BC6\u548C\u5206\u6B67\uFF0C\u6838\u5B9E\u4F9D\u636E\uFF0C\u7ED9\u51FA\u5EFA\u8BAE", value: value.focus || "", onChange: (e) => set({ ...value, focus: e.target.value }) }));
}
function ReviewDialog({ r, init, act, waiting, error, close }) {
  const manual = !!init.question;
  const members = r.members.filter((m2) => !manual || !m2.host);
  const [value, set] = useState3(() => ({ ...r.review, leader: manual ? members.find((m2) => m2.id === r.review.leader)?.id || members[0]?.id : r.review.leader }));
  const [ids, select] = useState3(() => init.replies?.map((e) => e.id) || []);
  async function save() {
    if (await act(manual ? "recap" : "review", { room: r.id, confirm: true, ...value, question: init.question?.id, replies: ids })) close();
  }
  return /* @__PURE__ */ React4.createElement("div", { className: "go-form" }, manual && /* @__PURE__ */ React4.createElement(React4.Fragment, null, /* @__PURE__ */ React4.createElement("h3", null, "\u9009\u62E9\u8981\u6C47\u603B\u7684\u56DE\u590D"), /* @__PURE__ */ React4.createElement("div", { className: "go-question" }, init.question.message), init.replies.map((e) => /* @__PURE__ */ React4.createElement("button", { key: e.id, className: "go-source", "aria-pressed": ids.includes(e.id), onClick: () => select(ids.includes(e.id) ? ids.filter((id) => id !== e.id) : [...ids, e.id]) }, /* @__PURE__ */ React4.createElement("b", null, ids.includes(e.id) ? "\u2713 " : "", name(e.by), " \xB7 ", clock(e.time)), e.message.includes("(cut here:") && /* @__PURE__ */ React4.createElement("small", null, " \xB7 \u539F\u8BB0\u5F55\u5DF2\u622A\u65AD"), /* @__PURE__ */ React4.createElement("span", { className: "line cut" }, e.message.slice(0, 120))))), /* @__PURE__ */ React4.createElement(ReviewFields, { ...{ members, value, set, manual } }), error && /* @__PURE__ */ React4.createElement("p", { role: "alert", className: "error" }, error), /* @__PURE__ */ React4.createElement("div", { className: "row go-bottom" }, /* @__PURE__ */ React4.createElement("small", { className: "grow" }, manual ? "\u4EC5\u8C03\u7528\u6240\u9009\u672C\u673A\u6210\u5458\uFF0C\u4F1A\u4F7F\u7528\u6A21\u578B\u989D\u5EA6\u3002" : "\u7528\u4E8E\u5F85\u6C47\u603B\u7684\u4EFB\u52A1\u548C\u540E\u7EED\u8F6E\u6B21\u3002"), /* @__PURE__ */ React4.createElement("button", { className: "go-action", disabled: !!waiting || manual && (!value.leader || !ids.length || ids.length > 8), onClick: save }, manual ? "\u6C47\u603B " + ids.length + " \u6761\u56DE\u590D" : "\u4FDD\u5B58\u8BBE\u7F6E")));
}
function Activity({ r, initial, preview, openSession, nav, now, close, openFile }) {
  const [group, viewGroup] = useState3(!!nav.group);
  const [selected, select] = useState3(nav.task);
  const [job, chooseJob] = useState3(nav.job);
  const jump = (event) => {
    close();
    nav.jump(event);
  };
  const locate = (e) => jump(e.id);
  const [id, choose] = useState3(initial || r.members[0]?.id);
  const [saved, show] = useState3(null);
  const [issue, warn] = useState3("");
  const [loading, wait] = useState3(false);
  const m2 = r.members.find((m3) => m3.id === id);
  if (!m2) return null;
  async function read2() {
    wait(true);
    warn("");
    try {
      const { preview: data } = await preview(id);
      show(data);
      if (!data.trace.length && !data.replies.length) warn("\u5DE5\u5177\u672A\u63D0\u4F9B\u53EF\u9884\u89C8\u7684\u4F1A\u8BDD\u8BB0\u5F55\uFF0C\u4E0B\u65B9\u4FDD\u7559\u7FA4\u5185\u6D88\u606F\u3002");
    } catch (e) {
      warn(e.message);
    } finally {
      wait(false);
    }
  }
  const trace = m2.trace?.length ? m2.trace : saved?.trace;
  const tasks = r.tasks.filter((t2) => t2.who === id);
  const t = tasks.find((t2) => t2.id === selected);
  const reviews = r.reviews.filter((x2) => x2.who === id && (x2.round === r.round || x2.id === job));
  const review = reviews.find((x2) => x2.id === job) || job?.startsWith("review-") && reviews.findLast((x2) => !x2.extra && x2.round === +job.slice(7));
  const switchTo = (member) => {
    const current = r.reviews.findLast((x2) => x2.who === member && x2.round === r.round);
    const task = r.tasks.find((t2) => t2.who === member && t2.state === "doing") || r.tasks.find((t2) => t2.who === member);
    choose(member);
    viewGroup(false);
    show(null);
    warn("");
    chooseJob(current?.id);
    select(current ? null : task?.id);
    nav.pick(current ? null : task?.id);
  };
  const rows = r.events.filter((e) => e.by === id || e.to?.includes(id) || e.by === "you" && e.kind === "say" && (!e.to?.length || e.to.includes(id)));
  return /* @__PURE__ */ React4.createElement("div", { className: "go-form" }, /* @__PURE__ */ React4.createElement("div", { className: "row wrap go-tabs" }, /* @__PURE__ */ React4.createElement("button", { className: "chip", "aria-pressed": group, onClick: () => viewGroup(true) }, "\u5168\u7FA4"), r.members.map((a) => /* @__PURE__ */ React4.createElement("button", { key: a.id, className: "chip", "aria-pressed": !group && id === a.id, disabled: loading, onClick: () => switchTo(a.id) }, name(a.agent), a.busy ? " \xB7 \u5FD9" : ""))), group ? /* @__PURE__ */ React4.createElement(RoomDigest, { ...{ r, now, locate, openFile } }) : /* @__PURE__ */ React4.createElement(React4.Fragment, null, /* @__PURE__ */ React4.createElement("div", { className: "row wrap" }, reviews.map((x2) => /* @__PURE__ */ React4.createElement("button", { className: "chip", key: x2.id, "aria-pressed": review?.id === x2.id, onClick: () => {
    chooseJob(x2.id);
    select(null);
    nav.pick(null);
  } }, x2.extra ? "\u8FFD\u52A0\u6C47\u603B \xB7 " + clock(x2.time) : "\u672C\u8F6E\u6C47\u603B")), tasks.map((x2) => /* @__PURE__ */ React4.createElement("button", { className: "chip", key: x2.id, "aria-pressed": selected === x2.id, onClick: () => {
    chooseJob(null);
    select(x2.id);
    nav.pick(x2.id);
  } }, r.each ? "\u672C\u8F6E\u72EC\u7ACB\u4F5C\u7B54" : x2.title))), review && /* @__PURE__ */ React4.createElement(ReviewRecord, { ...{ r, x: review, jump }, focus: () => {
    close();
    nav.focusReview(review.id);
  } }), t && /* @__PURE__ */ React4.createElement("div", { className: "go-record glass" }, /* @__PURE__ */ React4.createElement("b", null, t.title, " \xB7 ", { done: "\u5DF2\u5B8C\u6210", failed: "\u672A\u63D0\u4EA4", doing: "\u8FDB\u884C\u4E2D", need: "\u7B49\u4F60\u51B3\u5B9A", open: "\u5F85\u8BA4\u9886" }[t.state]), " ", /* @__PURE__ */ React4.createElement("small", null, duration(t.since, t.state === "doing" ? now : t.time)), t.details && /* @__PURE__ */ React4.createElement("details", null, /* @__PURE__ */ React4.createElement("summary", null, "\u539F\u59CB\u4EFB\u52A1"), /* @__PURE__ */ React4.createElement(Markdown, { text: t.details })), /* @__PURE__ */ React4.createElement("div", { className: "row wrap" }, /* @__PURE__ */ React4.createElement("button", { className: "chip on", onClick: () => {
    close();
    nav.pick(t.id, true);
  } }, "\u5B9A\u4F4D\u770B\u677F"), r.events.some((e) => e.id === t.rev) && /* @__PURE__ */ React4.createElement("button", { className: "chip", onClick: () => jump(t.rev) }, "\u5B9A\u4F4D\u6D88\u606F")), t.result && /* @__PURE__ */ React4.createElement(Markdown, { text: t.result })), /* @__PURE__ */ React4.createElement("div", { className: "row wrap" }, /* @__PURE__ */ React4.createElement("button", { className: "chip", onClick: () => {
    close();
    nav.target(m2.id);
  } }, "\u8865\u4E00\u53E5\u7ED9 ", name(m2.agent)), /* @__PURE__ */ React4.createElement("button", { className: "chip", onClick: () => nav.second(m2.id) }, "\u8BF7\u5176\u4ED6\u6210\u5458\u590D\u6838")), m2.sessionId && /* @__PURE__ */ React4.createElement(React4.Fragment, null, /* @__PURE__ */ React4.createElement("small", { className: "go-session-id" }, "\u4F1A\u8BDD ID \xB7 ", m2.sessionId), /* @__PURE__ */ React4.createElement("div", { className: "row wrap" }, m2.agent === "acp:dsh" && /* @__PURE__ */ React4.createElement("button", { className: "chip on", onClick: () => {
    if (!openSession(m2.sessionId)) warn("DSH \u672A\u5217\u51FA\u6B64\u4F1A\u8BDD\uFF0C\u53EF\u5728\u672A\u5206\u7EC4\u4E2D\u68C0\u67E5\u3002");
  } }, "\u5728 DSH \u6253\u5F00\u539F\u4F1A\u8BDD"), /* @__PURE__ */ React4.createElement("button", { className: "chip", disabled: loading, onClick: read2 }, loading ? "\u8BFB\u53D6\u4E2D\u2026" : "\u8BFB\u53D6\u4F1A\u8BDD\u8BB0\u5F55")), issue && /* @__PURE__ */ React4.createElement("small", { role: "status" }, issue)), saved?.replies.map((text, i) => /* @__PURE__ */ React4.createElement("details", { className: "go-receipt", key: i }, /* @__PURE__ */ React4.createElement("summary", null, "\u4F1A\u8BDD\u56DE\u590D ", i + 1, " \xB7 ", text.length, " \u5B57"), /* @__PURE__ */ React4.createElement(Markdown, { text }))), /* @__PURE__ */ React4.createElement("h3", null, "\u5DE5\u5177\u6D3B\u52A8 ", /* @__PURE__ */ React4.createElement("small", null, m2.doing || (m2.busy ? "\u5904\u7406\u4E2D" : "\u7A7A\u95F2"))), trace?.length ? /* @__PURE__ */ React4.createElement("ol", { className: "go-trace scroll" }, trace.map((x2, i) => /* @__PURE__ */ React4.createElement("li", { key: i }, x2))) : /* @__PURE__ */ React4.createElement("small", null, "\u5F53\u524D\u6CA1\u6709\u53EF\u7528\u7684\u5DE5\u5177\u4E8B\u4EF6\u3002\u53EA\u5C55\u793A\u672C\u673A\u6D3B\u52A8\u4F1A\u8BDD\u8FD4\u56DE\u7684\u8BB0\u5F55\u3002"), /* @__PURE__ */ React4.createElement("h3", null, "\u7FA4\u5185\u8BB0\u5F55"), rows.slice().reverse().map((e) => /* @__PURE__ */ React4.createElement("details", { className: "go-receipt", key: e.id }, /* @__PURE__ */ React4.createElement("summary", null, clock(e.time), " \xB7 ", e.summary ? "\u6C47\u603B" : e.by === "you" ? "\u4F60\u7684\u6D88\u606F" : e.kind === "say" ? "\u56DE\u590D" : e.message.slice(0, 65)), /* @__PURE__ */ React4.createElement(Markdown, { text: e.submission || e.message }), /* @__PURE__ */ React4.createElement("button", { className: "chip on", onClick: () => jump(e.id) }, "\u5B9A\u4F4D\u6D88\u606F")))));
}
function SecondLook({ r, nav, close }) {
  const [ids, set] = useState3([]), [focus, edit] = useState3("");
  const choices = r.members.filter((m2) => m2.id !== nav.member && !m2.offline);
  const names = ids.map((id) => MemberName(r, id)).join("\u3001");
  const draft = "\u8BF7 " + names + " \u72EC\u7ACB\u770B\u4E00\u904D\u4F60\u521A\u624D\u505A\u7684\u3002" + (focus.trim() ? "\u91CD\u70B9\u770B" + focus.trim() + "\u3002" : "") + "\u544A\u8BC9\u6211\u5B83\u4EEC\u63D0\u4E86\u4EC0\u4E48\uFF0C\u4F60\u540C\u610F\u54EA\u4E9B\u3001\u6539\u4E86\u54EA\u4E9B\u3002";
  return /* @__PURE__ */ React4.createElement("div", { className: "go-form" }, /* @__PURE__ */ React4.createElement("h3", null, "\u8BF7 ", MemberName(r, nav.member), " \u9080\u8BF7\u8C01\u590D\u6838"), /* @__PURE__ */ React4.createElement("div", { className: "row wrap" }, choices.map((m2) => /* @__PURE__ */ React4.createElement("button", { className: "chip", key: m2.id, "aria-pressed": ids.includes(m2.id), onClick: () => set(ids.includes(m2.id) ? ids.filter((x2) => x2 !== m2.id) : [...ids, m2.id]) }, name(m2.agent)))), /* @__PURE__ */ React4.createElement("textarea", { value: focus, onChange: (e) => edit(e.target.value), placeholder: "\u91CD\u70B9\u5173\u6CE8\u4EC0\u4E48\uFF08\u53EF\u9009\uFF09", maxLength: 500 }), ids.length > 0 && /* @__PURE__ */ React4.createElement("p", null, draft), /* @__PURE__ */ React4.createElement("small", null, "\u5C06\u8BF7\u6C42\u586B\u5230\u8F93\u5165\u6846\uFF0C\u53D1\u9001\u540E\u7531\u8BE5\u6210\u5458\u53D1\u8D77\u3002\u5DF2\u6709\u8349\u7A3F\u4F1A\u4FDD\u7559\u3002"), /* @__PURE__ */ React4.createElement("button", { className: "go-action", disabled: !ids.length, onClick: () => {
    close();
    nav.fill(draft);
  } }, "\u586B\u5165\u8349\u7A3F"));
}

// panel.jsx
var React6 = __toESM(require("react"), 1);

// panel.css
var panel_default = '.gohive {\n --ink:#1d222e;--sub:#51596a;--muted:#626977;--blue:#4968bb;--gold:#de941b;--track:#ccd5ea;--soft:#1735720c;--active:#4c6bba19;--glass:#ffffffa6;--paper:#f9faff;--cell:#fff;--net:#839ada35;--rim:#a5b3d250;--line:#2e3c5814;--shade:#1b29471a;--good:#347557;--shadow:0 8px 0 var(--shade),0 1px 2px #0001;--sheet:#e8edf7;\n --sky:radial-gradient(ellipse 84% 103% at 93% 0%,#cfdcfdd9,transparent 77%),radial-gradient(ellipse 95% 85% at 7% 100%,#e7e4f5,transparent 68%),linear-gradient(#ebf1fd,#f7f8fc);\n position:fixed;inset:0;z-index:140;isolation:isolate;display:flex;flex-direction:column;background:var(--sky);color:var(--ink);font:450 14px/1.45 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;text-align:left;overflow:hidden;letter-spacing:.01em;user-select:none;color-scheme:light;\n}\n.gohive[data-palette=dark]{--ink:#e7eaf2;--sub:#c2c7d3;--muted:#a4acba;--blue:#9eb8ff;--gold:#e7ac44;--track:#454c5e;--soft:#dde6ff10;--active:#8faffc2a;--glass:#ffffff12;--paper:#2e3340;--cell:#3b4459;--net:#849bd32e;--rim:#ffffff19;--line:#d3ddfd17;--shade:#11182733;--good:#86ccad;--sheet:#252b37;--sky:radial-gradient(ellipse 84% 103% at 93% 0%,#2d384fcc,transparent 77%),radial-gradient(ellipse 90% 75% at 4% 100%,#262738,transparent 68%),linear-gradient(#1d222b,#1e1e25);color-scheme:dark;}\n@media(prefers-color-scheme:dark){.gohive[data-palette=auto]{--ink:#e7eaf2;--sub:#c2c7d3;--muted:#a4acba;--blue:#9eb8ff;--gold:#e7ac44;--track:#454c5e;--soft:#dde6ff10;--active:#8faffc2a;--glass:#ffffff12;--paper:#2e3340;--cell:#3b4459;--net:#849bd32e;--rim:#ffffff19;--line:#d3ddfd17;--shade:#11182733;--good:#86ccad;--sheet:#252b37;--sky:radial-gradient(ellipse 84% 103% at 93% 0%,#2d384fcc,transparent 77%),radial-gradient(ellipse 90% 75% at 4% 100%,#262738,transparent 68%),linear-gradient(#1d222b,#1e1e25);color-scheme:dark;}}\n.gohive {\n & *,& *:before,& *:after{box-sizing:border-box;min-width:0;scrollbar-width:thin;scrollbar-color:transparent transparent}\n & *.scroll:hover,& dialog:hover{scrollbar-color:var(--rim) transparent}\n & button,& input,& textarea{font:inherit;color:inherit;letter-spacing:inherit;background:none;outline:0;border:none;margin:0;text-align:inherit;box-shadow:none;padding:0;cursor:pointer;border-radius:9px;white-space:normal;transition:background-color .13s,transform .13s}\n & input,& textarea{cursor:text;user-select:text}\n & button:hover:not(:disabled){background-color:var(--soft)}\n & button:active:not(:disabled){scale:.985}\n & button:disabled{cursor:default}\n & button[aria-label]{display:inline-flex;justify-content:center;align-items:center;min-width:26px;min-height:26px}\n & :is(button,input,textarea,[tabindex]):focus-visible{outline:2px solid var(--blue);outline-offset:-2px}\n & small,.small{font-size:12px;color:var(--muted);font-weight:500;line-height:1.5}\n & h1,& h2,& h3,& b,& strong{margin:0;font-weight:650}\n & h1{font-size:26px}\n & h2{font-size:18px;line-height:25px}\n & h3{font-size:15px;color:var(--sub)}\n & p{line-height:1.65;color:var(--sub);margin:10px 0}\n & svg{flex:none}\n & img{pointer-events:none}\n & .row{display:flex;align-items:center;gap:8px}\n & .wrap{flex-wrap:wrap}\n & .full{width:100%}\n & .cut{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n & .grow{flex:1;min-height:0}\n & .line{display:block}\n & .blue{color:var(--blue)}\n & .pre{white-space:pre-wrap;overflow-wrap:anywhere;user-select:text;word-break:break-word}\n & .scroll{overflow:auto;min-height:0;overscroll-behavior:contain}\n & .glass,& .lift{background:var(--glass);border:1px solid #ffffff14;border-radius:20px}\n & .lift{border-radius:30px;box-shadow:var(--shadow);backdrop-filter:blur(20px)}\n & .round{height:44px;width:44px;border-radius:50%;flex-shrink:0}\n & .dot{background:var(--blue);opacity:.66;width:7px;height:7px;border-radius:50%;display:inline-block;flex-shrink:0}\n & .dot.good{background:var(--good);opacity:1}\n & .chip{display:inline-flex;align-items:center;justify-content:center;gap:5px;border-radius:30px;padding:6px 11px;font-size:13px;background:var(--glass);white-space:nowrap;line-height:1.45;min-height:28px}\n & .chip.ink,& .chip.ink:hover:not(:disabled){background:var(--ink);color:var(--paper);font-weight:620}\n & .chip.on,& .chip[aria-pressed=true]{background:var(--active);color:var(--blue);font-weight:640}\n & .chip[disabled]{opacity:.52}\n & .go-av{display:inline-flex;vertical-align:middle;align-items:center;justify-content:center;flex:none;border-radius:30%;background:var(--soft);box-shadow:inset 0 0 0 .5px var(--line);color:var(--sub)}\n & .go-av img{width:78%;height:78%;object-fit:contain}\n & .go-av.bare{background:none;box-shadow:none}\n & .go-av.bare img{width:100%;height:100%}\n & .go-titlebar{height:40px;padding:0 16px 0 96px;flex:none;position:relative;-webkit-app-region:drag;gap:11px;color:var(--sub)}\n & .go-titlebar button{ -webkit-app-region:no-drag}\n & .go-find{position:absolute;left:50%;transform:translateX(-50%);background:var(--glass);height:28px;border-radius:10px;width:min(380px,36vw);padding:0 10px;font-size:13px}\n & .go-find small{font-size:11px;background:var(--paper);padding:0 6px;border-radius:5px}\n & .go-exit{font-size:12px;line-height:22px;gap:4px;padding:0 10px;border-radius:8px}\n & .go-exit{display:flex!important;padding:0 6px}\n & .go-surface{display:flex;flex:1;min-height:0}\n & main{display:flex;flex-direction:column;position:relative;flex:1;min-height:0;container-type:inline-size}\n & .go-side{width:285px;border-right:1px solid var(--line);padding:4px 10px 0;display:flex;flex-direction:column}\n & .go-side nav{padding-bottom:9px}\n & .go-side nav button{height:36px;gap:12px;padding:0 10px 0 14px;margin-bottom:2px;font-size:14px;color:var(--sub);border-radius:10px}\n & .go-side .selected{color:var(--ink);background:var(--active);font-weight:650;box-shadow:inset 0 0 0 .6px #647ed427}\n & .go-tools{padding:10px 0;border-block:1px solid var(--line);gap:5px}\n & .go-tools .chip{font-size:12px;min-height:27px;padding:3px 7px;gap:3px;background-color:transparent;border:1px solid var(--line)}\n & .go-tools .chip.ink{background:var(--ink)}\n & .go-recent{height:44px;color:var(--sub);font-size:12px;padding:0 0 0 10px;gap:5px}\n & .go-filters{gap:4px;margin-bottom:8px}\n & .go-filters .chip{padding:4px 8px;font-size:12px;min-height:27px}\n & .go-side .scroll small.line{margin:19px 10px 4px;font-weight:630}\n & .go-recentrow{height:44px;font-size:15px;padding:0 10px;border-radius:13px}\n & .go-foot{border-top:1px solid var(--line);gap:15px;padding:12px 1px 14px 19px;font-size:12px}\n & .go-foot small{font-size:11px}\n & .go-overview{flex:1;width:100%;max-width:1760px;margin:auto;display:grid;grid-template-columns:clamp(256px,22cqw,340px) minmax(0,1fr) clamp(280px,24cqw,400px);gap:28px;padding:18px 28px 0;min-height:0}\n & .go-groups,& .go-news,& .go-center{display:flex;flex-direction:column;min-height:0;position:relative}\n & .go-heading{height:65px;flex:none}\n & .go-heading small{display:block;color:var(--sub);font-size:12.5px}\n & .go-label{height:28px;line-height:28px;margin-bottom:8px;flex:none}\n & .go-label small{font-weight:650}\n & .go-news{padding-top:65px}\n & .go-group{display:block;padding:12px 13px;margin-bottom:10px;width:100%;border-radius:20px}\n & button.glass:hover:not(:disabled),& button.lift:hover:not(:disabled){background:var(--paper)}\n & .go-meter{display:flex;height:4px;margin:9px 0 10px;gap:3px}\n & .go-meter span{border-radius:4px;flex:1;overflow:hidden;background:var(--track)}\n & .go-meter i{display:block;height:100%;background:var(--gold)}\n & .go-meter [data-kind=doing] i{background:linear-gradient(90deg,#eec477,var(--gold))}\n & .go-meter [data-kind=need] i{background:var(--blue)}\n & .go-seat{height:23px;font-size:13px;gap:8px}\n & .go-seat span.cut{color:var(--sub);font-size:12px}\n & .go-last{font-size:12px;color:var(--sub);margin-top:9px;line-height:17px}\n & .go-add{display:flex;width:100%;justify-content:center;align-items:center;border:1px solid var(--line);color:var(--blue);font-weight:650;height:44px;gap:6px;border-radius:30px;margin:10px 0}\n & .go-empty{padding:12px;font-size:13px;display:block;text-align:center;width:100%;color:var(--sub)}\n & .go-event{display:flex;align-items:center;gap:2px;width:100%;height:36px}\n & .go-event>.cut{margin:0 10px;line-height:22px}\n & .go-event small{font-size:11px;white-space:nowrap}\n & .go-event svg{color:var(--sub)}\n & .go-map{position:relative;flex:1;isolation:isolate;overflow:hidden}\n & .go-net,& .go-layer{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}\n & .go-over{z-index:2}\n & .go-cell,& .go-device{position:absolute;transform:translate(-50%,-50%);display:flex;justify-content:center;align-items:center;border-radius:50%}\n & .go-cell{z-index:1;transition:opacity .15s ease}\n & .go-cell .go-av{position:relative;transition:transform .16s ease}\n & .go-cell.asked .go-av{transform:translateY(-18%)}\n & .go-cell:hover:not(:disabled){background:none}\n & .go-cell:hover:not(:disabled) .go-av{transform:scale(1.07)}\n & .go-cell.asked:hover:not(:disabled) .go-av{transform:translateY(-18%) scale(1.07)}\n & .go-device{z-index:3;color:var(--sub);background:var(--glass);border-radius:20px;border:1px solid var(--line);font-size:12px;padding:3px 8px;gap:4px;white-space:nowrap;font-weight:650;line-height:17px}\n & .go-device:hover:not(:disabled){background:var(--paper)}\n & .go-device strong,& .go-note strong{color:var(--gold)}\n & .go-device .dot{height:6px;width:6px}\n & .go-captions{position:absolute;inset:0;pointer-events:none;z-index:4;overflow:hidden}\n & .go-capslot{position:absolute;display:flex;pointer-events:none}\n & .go-caption{max-width:100%;background:var(--paper);border:1px solid var(--rim);border-radius:13px;padding:6px 10px;box-shadow:0 6px 18px var(--shade);color:var(--ink);font-size:12px;line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:break-word;animation:go-caption var(--cap-ms,3000ms) ease both}\n & .go-caption.note{padding:4px 10px;color:var(--gold);font-weight:620;font-size:11.5px;-webkit-line-clamp:1}\n & .go-timeline{padding:8px 13px 10px;margin:8px 0 22px;flex:none}\n & .go-timeline .row{height:28px}\n & .go-timeline small{font-weight:600}\n & .go-bars{display:flex;align-items:flex-end;gap:2px;height:30px;cursor:ew-resize;touch-action:none;position:relative}\n & .go-bars i{flex:1;border-radius:2px;pointer-events:none}\n & .go-bars em{position:absolute;bottom:0;width:2px;height:25px;border-radius:2px;background:var(--blue)}\n & .go-float{position:absolute;bottom:22px;left:0;right:0;padding:16px;background:var(--paper);box-shadow:var(--shadow);z-index:4;max-height:82%;overflow:auto}\n & .go-float .row+.row{margin-top:12px}\n & .go-inset{background:var(--soft);padding:10px;border-radius:14px;margin:9px 0;white-space:pre-wrap;overflow-wrap:anywhere;font-size:13px}\n & .go-inset .row{margin-top:7px}\n & .pulse{animation:go-link 1.6s infinite linear}\n\n & .go-room{display:grid;grid-template-columns:minmax(0,1fr) 360px;gap:32px;padding:6px 16px 10px 28px;min-height:0;flex:1}\n & .go-chat{display:flex;flex-direction:column;min-height:0;width:100%;max-width:870px;margin:0 auto;position:relative}\n & .go-chat header{height:52px;gap:9px;flex:none;padding-right:12px}\n & .go-name{padding:5px 15px;text-align:left;max-width:calc(100% - 57px)}\n & .go-name b{display:block;font-size:16px}\n & .go-name small{display:block;font-size:12px;color:var(--sub)}\n & .go-log{margin:6px -3px 0;padding:0 8px 12px}\n & .go-note{text-align:center;font-size:12px;color:var(--sub);margin:11px 0 5px}\n & .go-note button{display:inline-flex;align-items:center;gap:5px;max-width:100%;overflow-wrap:anywhere}\n & .go-note .row{justify-content:center;gap:6px;margin:5px 0 12px}\n & .go-note .chip{font-size:12px;background:var(--soft);font-weight:580;padding:3px 7px;min-height:26px}\n & .go-speech{display:flex;flex-direction:column;align-items:flex-start;gap:7px;margin-top:14px}\n & .go-speech .row{gap:8px}\n & .go-speech small{font-size:11px}\n & .go-bubble{max-width:95%;background:var(--glass);padding:10px 13px;border-radius:4px 20px 20px 20px;font-size:14px;line-height:1.55}\n & .go-speech.mine{align-items:flex-end;margin-bottom:15px}\n & .mine .go-bubble{background:var(--active);border-radius:20px 5px 20px 20px}\n & .go-quote{border-left:2px solid var(--track);padding-left:7px;color:var(--sub);font-size:12px;margin-bottom:6px}\n & .mention{display:inline-flex;align-items:center;gap:4px;color:var(--blue);background:var(--active);border-radius:7px;padding:0 6px;margin-right:6px;font-weight:650}\n & .go-original{display:flex;align-items:center;gap:4px;font-size:11px;color:var(--sub);margin-top:4px}\n & .go-dock{position:relative;display:grid;gap:11px;padding-top:6px}\n & .go-doing{font-size:12px}\n & .go-doing button{padding:6px 10px;gap:10px}\n & .go-doing .go-av{border-radius:50%;box-shadow:0 0 0 1px var(--gold)}\n & .go-doing+button.round{height:36px;width:36px}\n & .go-compose{min-height:54px;padding:6px 6px 6px 17px}\n & .go-compose textarea{flex:1;resize:vertical;padding:6px 0;max-height:25vh}\n & .go-compose .round{height:40px;width:40px;border:1px solid var(--line);color:var(--sub)}\n & .go-compose .round:disabled{opacity:.5}\n & .go-placeholder{color:var(--muted);height:36px}\n & .go-to{font-weight:600;color:var(--blue)}\n & .go-menu{position:absolute;bottom:64px;z-index:4;background:var(--paper);border-radius:16px;padding:7px}\n & .go-menu button{padding:8px 15px;width:100%}\n & .go-boardcol{display:flex;flex-direction:column;align-items:flex-end;gap:14px;padding:4px 16px 0;min-height:0}\n & .go-members{display:flex;align-items:center;min-height:44px;padding:5px 8px 5px 15px}\n & .go-members .go-av{margin-left:-8px;border:1px solid var(--glass)}\n & .go-board{width:100%;padding:9px 14px 5px;border-radius:20px}\n & .go-board>.row{height:24px;gap:6px}\n & .go-board>.go-meter{margin:5px 0 16px}\n & .go-task>button{height:34px;gap:9px}\n & .go-task>button small{max-width:38%}\n & .go-taskbody{padding:2px 0 7px 23px;overflow-wrap:anywhere;font-size:13px}\n & .go-taskbody .pre{margin:6px 0}\n & .go-status{height:16px;width:16px;flex:none;display:inline-grid;place-items:center;border-radius:50%;border:1.6px dashed var(--muted);color:var(--gold);font-weight:650;font-size:12px}\n & .go-status.done{border:1.7px solid var(--gold)}\n & .go-status.doing{border:1.6px solid var(--rim);border-top-color:var(--gold);border-right-color:var(--gold)}\n & .go-status.need{color:var(--blue);border:1.6px solid currentColor}\n & .strike{text-decoration:line-through;color:var(--muted)}\n & .go-steps{display:flex;gap:5px;flex-wrap:wrap;margin:5px 0}\n & .go-steps span{background:var(--active);border-radius:14px;padding:2px 8px;font-size:12px;font-weight:650;color:var(--sub)}\n & .go-steps .past{background:none;box-shadow:inset 0 0 0 1px var(--rim);text-decoration:line-through}\n & .go-steps .active{background:var(--gold);color:#fff}\n & .go-addtask{height:34px;gap:9px;width:100%;color:var(--sub);font-size:13px}\n & .go-extra{margin:60px auto 0;padding:0 16px 36px;max-width:720px;width:100%}\n & .go-extra>.glass{padding:12px 16px;margin:20px -6px}\n & .go-info{padding:13px 6px;gap:13px;font-size:15px}\n & .go-extra .go-info small{margin-top:3px}\n & .go-dialog{position:fixed;inset:0;margin:auto;padding:0 22px 21px;width:min(452px,calc(100vw - 28px));max-width:98%;max-height:calc(100dvh - 56px);overflow:auto;background:var(--sheet);border:none;border-radius:27px;color:var(--ink);box-shadow:0 20px 90px #14245133;overscroll-behavior:contain}\n & .go-dialog::backdrop{background:#16234558;backdrop-filter:blur(4px)}\n & .go-dialogtop{min-height:61px;background:var(--sheet);position:sticky;top:0;z-index:2}\n & .go-dialogtop button{background:var(--soft);border-radius:50%}\n & .go-form{display:flex;flex-direction:column;gap:10px}\n & .go-form>textarea,& input{background:var(--glass);border-radius:17px;padding:14px 15px;width:100%;font-size:15px;resize:vertical;min-height:50px}\n & .go-form>textarea{min-height:94px;max-height:175px}\n & .go-form h3{margin:4px 3px 0;font-size:14px}\n & .go-form h3 small{margin-left:4px}\n & .go-form .chip{font-weight:600;padding:6px 10px;gap:7px}\n & .go-modes{display:grid;grid-template-columns:1fr 1fr;gap:10px}\n & .go-modes button{display:flex;flex-direction:column;align-items:flex-start;background:var(--glass);border-radius:14px;padding:9px 11px;border:1px solid transparent}\n & .go-modes button[aria-pressed=true]{border-color:var(--blue);background:var(--active);color:var(--blue)}\n & .go-modes button span{font-size:12px;color:var(--sub);margin-top:2px}\n & .go-modes button b{margin-top:5px}\n & .go-modes button svg{opacity:.58}\n & .go-modes button[aria-pressed=true] svg{opacity:1}\n & .go-modeslist{padding:3px 12px;border-radius:16px}\n & .go-modeslist .row{height:40px}\n & .go-modeslist .row+.row{border-top:1px solid var(--line)}\n & .go-modeslist .chip{font-size:12px;color:var(--sub);background:var(--soft);padding:4px 10px}\n & .go-form .go-bottom{margin:0 -4px -12px;padding:10px 4px 7px;position:sticky;bottom:-13px;z-index:1;background:var(--sheet);border-top:1px solid var(--line)}\n & .go-form .go-bottom .chip{white-space:normal}\n & .go-news .scroll{padding-bottom:115px}\n & .go-chat .round,& .go-task .go-status,& .go-name,& .go-chip,& .chip,& .go-add,& .go-members,& .go-device,& .go-compose{corner-shape:round}\n & .go-dialog{scroll-padding:66px 0 78px}\n & .go-action{background:var(--ink);color:var(--paper);padding:10px 20px;border-radius:30px;font-weight:620}\n & .go-action:hover:not(:disabled){background:var(--blue);color:var(--paper)}\n & .go-action:disabled{opacity:.33}\n & .go-confirm{max-height:28vh;overflow:auto;padding:16px}\n & .go-results{margin-top:12px}\n & .go-results button{padding:12px 9px}\n & .go-results:not(:empty)+.go-none{display:none}\n & .go-loader{display:grid;justify-items:center;gap:15px;margin:auto}\n & .go-error{position:absolute;left:50%;top:50px;transform:translateX(-50%);padding:12px 18px;background:var(--paper);border-radius:16px;box-shadow:var(--shadow);width:max-content;max-width:88%;z-index:5;overflow-wrap:anywhere}\n & .error,& .go-error{color:#c45240}\n}\n@keyframes go-link{to{stroke-dashoffset:-52}}\n@keyframes go-caption{0%{opacity:0;transform:translateY(8px) scale(.88)}10%{opacity:1;transform:translateY(0) scale(1)}88%{opacity:1;transform:translateY(0) scale(1)}100%{opacity:0;transform:translateY(-4px) scale(1)}}\n@media(prefers-reduced-motion:reduce){.gohive .pulse,.gohive .go-caption{animation:none}}\n@media(max-height:875px){\n .gohive .go-dialog .go-form{gap:8px}\n .gohive .go-dialog .go-dialogtop{min-height:52px}\n .gohive .go-dialog .go-modes button{padding:7px 10px}\n .gohive .go-dialog .go-modeslist .row{height:36px}\n .gohive .go-dialog .go-form>textarea{min-height:80px;line-height:1.35;padding:11px 13px}\n .gohive .go-dialog .go-form .go-modes button svg{height:47px}\n}\n@media(max-width:1190px){.gohive .go-side{width:234px}}\n@media(max-width:980px){.gohive .go-side{width:217px}.gohive .go-titlebar{padding-left:86px}.gohive .go-filters{gap:2px}.gohive .go-filters .chip{font-size:11px;padding-inline:6px}}\n@media(max-width:810px){.gohive .go-side{position:absolute;z-index:10;left:0;top:40px;bottom:0;width:265px;background:var(--sheet);box-shadow:0 14px 40px var(--shade)}}\n@media(max-width:695px){.gohive .go-find{position:static;transform:none;width:auto}.gohive .go-find small,.gohive .go-find span{display:none}.gohive .go-titlebar{gap:3px;padding-right:5px}}\n@container(max-width:885px){\n .gohive .go-overview{grid-template-columns:clamp(198px,26cqw,245px) 1fr clamp(185px,26cqw,255px);padding:14px 16px 0;gap:16px}\n .gohive .go-room{grid-template-columns:minmax(0,1fr) 280px;gap:15px;padding-inline:14px}\n .gohive .go-boardcol{padding-inline:0}\n}\n@container(max-width:683px){\n .gohive .go-overview{display:flex;flex-direction:column;overflow:auto;padding-top:12px}\n .gohive .go-heading{position:absolute;top:12px;left:15px}\n .gohive .go-center{order:-1;height:410px;flex:none;margin-top:38px}\n .gohive .go-map{min-height:270px}\n .gohive .go-groups,.gohive .go-news{position:static;padding:0;flex:none}\n .gohive .go-timeline{margin-bottom:0}\n .gohive .go-room{display:flex;flex-direction:column;gap:10px}\n .gohive .go-chat{flex:1}\n .gohive .go-boardcol{max-height:31%;flex:none}\n .gohive .go-members{position:absolute;top:8px;right:15px}\n .gohive .go-chat header{margin-right:95px}\n .gohive .go-board{border-radius:16px}\n}\n.gohive {\n & select{color:var(--ink);font:inherit;font-size:13px;border-radius:9px;padding:5px 7px;border:1px solid var(--rim);background:var(--paper);max-width:100%}\n & .go-trust{margin:18px 0;cursor:pointer}\n & .go-trust input[type=checkbox]{width:17px;height:17px;min-height:0;accent-color:var(--blue);cursor:pointer;padding:0;appearance:auto}\n & .go-path{font-size:13px;border-radius:12px;padding:10px 12px;min-height:40px}\n & .go-pair textarea{width:100%;padding:10px;resize:none;word-break:break-all;background:var(--soft);border-radius:10px;margin:10px 0}\n & .go-pair svg{display:block;max-width:100%;margin:16px auto}\n & .go-files .chip{max-width:100%;display:block}\n & .go-files input[hidden]{display:none}\n & .go-dock .go-files{max-height:90px;overflow:auto}\n & .go-extra .chip:disabled{opacity:.55}\n & .go-device{max-width:175px;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}\n}\n.gohive .go-summary{margin:15px 0;padding:12px 15px;overflow:auto;max-height:32vh;overflow-wrap:anywhere;user-select:text}\n.gohive .go-defaults{margin:14px 0}\n.gohive .go-defaults summary{cursor:pointer;color:var(--blue)}\n.gohive .go-defaults>*{display:block;margin-top:8px}\n.gohive .go-defaults .row{display:flex}\n.gohive .go-status.failed{color:#cf4942;border:1px solid currentColor}\n.gohive {\n & .go-dialog:has(.go-choice){width:min(534px,calc(100vw - 28px))}\n & .go-choicebox{flex:1 0 100%}\n & .go-choicecard{padding:13px 14px;border-radius:15px;margin:10px 0}\n & .go-choices .go-choicecard{margin:0 0 8px}\n & .go-choice{display:grid;grid-template-columns:minmax(0,1fr) minmax(114px,30%);gap:10px;margin:9px 0}\n & .go-choice label{color:var(--sub);font-size:12px;display:flex;gap:4px;flex-direction:column}\n & .go-choice select{width:100%;min-height:35px;cursor:pointer;padding-inline:9px;text-overflow:ellipsis}\n & .go-choice select:disabled{cursor:default;opacity:.68}\n & .go-choice select:focus-visible,& .go-choicecard select:focus-visible{outline:2px solid var(--blue);outline-offset:1px}\n & .go-modelstamp{color:var(--blue);font-size:13px;max-width:57%;border-radius:8px;background:var(--active);padding:4px 9px}\n & .go-speech .go-modelstamp{font-size:11px;padding:2px 5px;max-width:49%}\n & .go-blank{display:grid;justify-items:center;align-content:center;gap:9px;min-height:190px;color:var(--sub);text-align:center}\n & .go-members.go-roster{width:100%;padding:8px 13px;display:block;border-radius:17px;max-height:27%;flex-shrink:0;overflow:auto;text-align:left}\n & .go-roster>.row{font-size:12px;gap:6px;min-height:28px}\n & .go-roster>.row>span.cut{flex:none}\n & .go-roster .go-av{margin:0}\n & .go-roster small{font-size:11px;text-align:right;color:var(--blue)}\n & .go-info:has(.go-choicebox){border-top:1px solid var(--line);gap:7px}\n & .go-form .go-path{font-size:14px}\n & .go-choicecard .chip{font-size:12px}\n}\n@container(max-width:683px){\n .gohive .go-members.go-roster{display:flex;position:static;max-height:46px;gap:16px;overflow-x:auto;justify-content:flex-start}\n .gohive .go-members.go-roster>.row{flex:none;max-width:235px}\n .gohive .go-room:has(.go-roster) header{margin-right:0}\n .gohive .go-boardcol:has(.go-roster){gap:8px;max-height:36%}\n .gohive .go-extra .go-info{flex-wrap:wrap;gap:6px}\n .gohive .go-extra .go-modelstamp{order:5;max-width:100%;flex:1 0 90%}\n}\n@media(max-width:435px){\n .gohive .go-choice{grid-template-columns:1fr}\n .gohive .go-dialog{padding-inline:14px}\n}\n\n.gohive {\n & .go-titlebar .go-fold{width:32px;height:30px;border-radius:8px;color:var(--ink)}\n & .go-fold[aria-expanded=true]{background:var(--soft)}\n & .go-chat header .go-name{max-width:calc(100% - 160px)}\n & .go-process,& .go-review{flex:none}\n & .go-review{padding:10px 14px;font-size:13px}\n & .go-switch{border-radius:18px;background:var(--soft);padding:3px;gap:2px}\n & .go-switch button{border-radius:16px;padding:4px 12px;font-size:13px;color:var(--sub)}\n & .go-switch button[aria-pressed=true]{color:var(--blue);background:var(--glass);font-weight:650}\n & .go-switch button:disabled{opacity:.55}\n & .go-tools .go-files{flex:1}\n & .go-log{padding:0 4px 14px;margin-inline:0;scrollbar-gutter:stable}\n & .go-speech>.row{flex-wrap:wrap;max-width:100%}\n & .go-bubble{padding:13px 16px;user-select:text;overflow-wrap:anywhere}\n & .go-speech:not(.mine) .go-bubble{max-width:100%}\n & .synthesis .go-bubble{box-shadow:inset 3px 0 var(--blue);border-radius:4px 16px 16px 4px}\n & .go-original{font-size:13px;color:var(--blue);margin-top:9px;padding:3px 0}\n & .go-md{display:flow-root;user-select:text;line-height:1.72;overflow-wrap:anywhere;white-space:normal;color:var(--ink)}\n & .go-md p{color:inherit;line-height:inherit;margin:.68em 0}\n & .go-md :is(h2,h3,h4,h5,h6){margin:1em 0 .35em;line-height:1.45;font-size:1.05em;color:inherit;font-weight:650}\n & .go-md h2{font-size:1.24em}\n & .go-md h3{font-size:1.13em}\n & .go-md :is(ul,ol){margin:.5em 0;padding-left:1.5em}\n & .go-md ul{list-style:disc}\n & .go-md ol{list-style:decimal}\n & .go-md li{margin:.2em 0}\n & .go-md blockquote{margin:.7em 0;padding:.15em 1em;border-left:3px solid var(--blue);color:var(--sub)}\n & .go-md code{background:var(--soft);padding:.15em .36em;border-radius:4px;font: .91em/1.55 ui-monospace,monospace}\n & .go-md pre,& .go-table{max-width:100%;overflow:auto;scrollbar-color:var(--rim) transparent;border-radius:10px;margin:.85em 0}\n & .go-md pre{background:var(--soft);padding:12px;white-space:pre;overflow-wrap:normal}\n & .go-md pre code{background:none;padding:0}\n & .go-md a{text-decoration:underline;text-underline-offset:3px;color:var(--blue)}\n & .go-md hr{margin:1em auto;border:0;border-top:1px solid var(--rim)}\n & .go-table{border:1px solid var(--rim)}\n & .go-table table{width:100%;border-collapse:collapse;font:inherit;font-size:.95em;line-height:1.62;color:inherit}\n & .go-table :is(th,td){padding:8px 10px;min-width:8em;vertical-align:top;border:1px solid var(--line)}\n & .go-table th{background:var(--active);font-weight:650}\n & .go-table tr:nth-child(even){background:var(--soft)}\n & .go-md>:first-child{margin-top:0}\n & .go-md>:last-child{margin-bottom:0}\n & .go-trace{max-height:180px;margin:0;padding-left:26px;color:var(--sub);overflow-wrap:anywhere;user-select:text}\n & .go-receipt{border-radius:12px;background:var(--glass);padding:9px 12px;overflow-wrap:anywhere;text-align:left;font-size:13px}\n & .go-receipt summary{cursor:pointer;color:var(--blue)}\n & .go-receipt[open] summary{margin-bottom:.6em}\n & .go-note .go-receipt{margin:6px auto;max-width:94%;width:fit-content}\n & .go-note .go-receipt[open]{width:100%}\n & .go-dialog:has(.go-receipt){width:min(620px,calc(100vw - 28px))}\n & .go-question{max-height:115px;overflow:auto;overflow-wrap:anywhere;color:var(--sub)}\n & .go-source{padding:10px 12px;background:var(--glass);border-radius:12px}\n & .go-source[aria-pressed=true]{background:var(--active);color:var(--blue)}\n & .go-source span{margin-top:4px;color:var(--sub);font-size:12px}\n}\n\n.gohive .go-boardcol .go-board{min-height:76px}\n.gohive .go-boardcol .go-recent-recap{align-self:stretch}\n.gohive .go-question{max-height:145px}\n@container(max-width:683px){\n .gohive .go-boardcol .go-recent-recap{display:none}\n}\n\n.gohive .go-session-id{user-select:text;overflow-wrap:anywhere}\n.gohive .go-speaker{padding:3px 4px;margin-left:-4px}\n\n.gohive {\n & .go-board>.go-meter{margin-bottom:8px}\n & .go-boardcol .go-board{min-height:98px;scroll-padding:10px}\n & .go-board .go-job{height:33px;padding:0 6px;border-radius:9px;font-size:13px}\n & .go-job:is(:hover,:focus),& .go-live:hover,& .go-ref:hover,& .go-task:has(.go-taskbody){background:var(--active)}\n & .go-job.doing,& .go-job.doing small{color:var(--blue);font-weight:600}\n & .go-jobmark{display:inline-block;flex:none;width:8px;height:8px;border-radius:50%;background:var(--gold)}\n & .go-job.done .go-jobmark{background:#309673}\n & .go-job.doing .go-jobmark,& .go-process .go-jobmark{background:var(--blue);box-shadow:0 0 0 4px var(--active)}\n & .go-job.failed .go-jobmark,& .go-job.missing .go-jobmark{background:#d65d52}\n & .go-task{padding:0 5px;border-radius:10px}\n & .go-pending{padding:10px 14px;border-radius:18px;max-height:24dvh;overflow-wrap:anywhere;font-size:13px}\n & .go-news .go-pending{max-height:none;padding:9px}\n & .go-dock{grid-template-columns:minmax(0,1fr);gap:8px}\n & .go-doing{max-height:17dvh;border-radius:17px}\n & .go-live{padding:8px;text-align:left;border-radius:12px;font-size:13px}\n & .go-live small.line{margin:4px 0 0}\n & .go-dialog:has(.go-tabs,.go-file-image){width:min(640px,calc(100vw - 28px))}\n & .go-figures{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}\n & .go-figures div{display:grid;gap:3px;padding:12px;border-radius:16px;background:var(--active)}\n & .go-figures b{font-size:16px}\n & .go-record{border-radius:17px;padding:14px;display:grid;grid-template-columns:minmax(0,1fr);gap:10px;font-size:14px;overflow-wrap:anywhere}\n & .go-record p{margin:0}\n & .go-ref{max-width:100%;padding:7px;border-radius:8px;color:var(--blue);font-size:13px;text-align:left}\n & .go-form summary{cursor:pointer;overflow-wrap:anywhere}\n & .go-burst{font-size:13px;padding-left:10px;border-left:2px solid var(--line)}\n & .go-burst summary span{display:inline-block;border-radius:50%;background:var(--gold);width:8px;height:8px;margin:0 9px}\n & .go-burst summary .talk{background:var(--blue)}\n & .go-burst>small{display:block;margin-top:9px;border-bottom:1px dashed var(--line)}\n & .go-file-image{max-width:100%;max-height:62dvh;object-fit:contain}\n}\n.gohive {\n & .go-to{touch-action:none;user-select:none}\n & .go-recipient .go-menu{left:0;bottom:60px;max-height:52dvh;overflow:auto}\n & .go-dial button{position:fixed;transform:translate(-50%,-50%);z-index:15;border-radius:22px;background:var(--paper);height:42px;min-width:42px;color:var(--blue);font-weight:700;display:grid;place-items:center}\n & .go-dial small{position:absolute;bottom:100%;padding:2px 6px;border-radius:9px;background:var(--paper);white-space:nowrap}\n & .go-dial button:is(:hover,[aria-pressed=true]){outline:3px solid var(--blue)}\n & .go-recipient .go-to{max-width:115px;overflow:hidden;text-overflow:ellipsis}\n}\n@media(prefers-reduced-motion:no-preference){\n .gohive .go-cell.hot .go-spin{animation:go-spin 2s linear infinite}\n .gohive .go-meter [data-kind=doing] i{background:linear-gradient(90deg,var(--gold),#ffe1a8,var(--gold));background-size:200% 100%;animation:go-sweep 1.9s linear infinite}\n}\n@keyframes go-spin{to{stroke-dashoffset:-100}}\n@keyframes go-sweep{to{background-position:200% 0}}\n.gohive .go-compose:has(.go-dial){backdrop-filter:none;background:var(--paper)}\n.gohive .go-dial button{box-shadow:0 2px 10px var(--shade);border:1px solid var(--line)}\n.gohive .go-dial button small{left:44px;bottom:10px}\n.gohive .go-dial button:first-child small{left:auto;bottom:44px}\n.gohive .go-dial-mask{position:fixed;inset:0;background:#1d29493d;backdrop-filter:blur(4px);z-index:14}\n';

// hive-map.jsx
var React5 = __toESM(require("react"), 1);

// geometry.js
var clamp = (a, n, b2) => Math.max(a, Math.min(n, b2));
var positions = [
  [[0.5, 0.44]],
  [[0.3, 0.74], [0.64, 0.26]],
  [[0.24, 0.76], [0.34, 0.3], [0.78, 0.5]],
  [[0.22, 0.8], [0.32, 0.38], [0.8, 0.56], [0.72, 0.1]],
  [[0.2, 0.82], [0.3, 0.42], [0.8, 0.66], [0.78, 0.22], [0.36, 0.06]],
  [[0.18, 0.84], [0.26, 0.46], [0.62, 0.86], [0.8, 0.5], [0.72, 0.1], [0.26, 0.08]]
];
var comb = [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 1], [2, 0], [1, -1], [0, -1], [2, -1], [-1, 0]];
var corners = (x2, y2, r) => Array.from({ length: 6 }, (_2, k2) => [x2 + r * Math.sin(Math.PI * k2 / 3), y2 - r * Math.cos(Math.PI * k2 / 3)]);
var mid = (a, b2, t = 0.5) => [a[0] * (1 - t) + b2[0] * t, a[1] * (1 - t) + b2[1] * t];
var curve = (a, closed) => a.map((p, i) => {
  if (!closed && !i) return "M" + p;
  if (!closed && i === a.length - 1) return "L" + p;
  const t = closed ? 0.28 : 0.42;
  return (i ? "L" : "M") + mid(p, a[(i + a.length - 1) % a.length], t) + " Q" + p + " " + mid(p, a[(i + 1) % a.length], t);
}).join(" ") + (closed ? "Z" : "");
var ckey = (p) => Math.round(p[0] + 0.013) + "," + Math.round(p[1] + 0.013);
var ekey = (a, b2) => a < b2 ? a + "|" + b2 : b2 + "|" + a;
function traceHex(ctx, x2, y2, r, soft = 0.26) {
  const pts = corners(x2, y2, r);
  ctx.beginPath();
  for (let k2 = 0; k2 < 6; k2++) {
    const c = pts[k2], from = mid(c, pts[(k2 + 5) % 6], soft), to = mid(c, pts[(k2 + 1) % 6], soft);
    if (k2 === 0) ctx.moveTo(from[0], from[1]);
    else ctx.lineTo(from[0], from[1]);
    ctx.quadraticCurveTo(c[0], c[1], to[0], to[1]);
  }
  ctx.closePath();
}
function makePath(waypoints, links = /* @__PURE__ */ new Set()) {
  if (!waypoints.length) return { points: [[0, 0]], at: [0], length: 0, links, d: "", pointAt: () => [0, 0], part: () => [] };
  const pts = [waypoints[0]];
  for (let i = 1; i < waypoints.length - 1; i++) {
    const p = waypoints[i], from = mid(p, waypoints[i - 1], 0.42), to = mid(p, waypoints[i + 1], 0.42);
    for (let k2 = 0; k2 <= 5; k2++) {
      const t = k2 / 5;
      pts.push(mid(mid(from, p, t), mid(p, to, t), t));
    }
  }
  if (waypoints.length > 1) pts.push(waypoints[waypoints.length - 1]);
  const at2 = [0];
  for (let i = 1; i < pts.length; i++) at2.push(at2[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const length = at2[at2.length - 1];
  function pointAt(dist) {
    if (pts.length < 2) return pts[0];
    const d = clamp(0, dist, length);
    let lo = 1, hi = pts.length - 1;
    while (lo < hi) {
      const m2 = lo + hi >> 1;
      if (at2[m2] < d) lo = m2 + 1;
      else hi = m2;
    }
    const span = at2[lo] - at2[lo - 1];
    return mid(pts[lo - 1], pts[lo], span === 0 ? 0 : (d - at2[lo - 1]) / span);
  }
  function part(fromDist, toDist) {
    const a = clamp(0, fromDist, length), b2 = clamp(0, toDist, length);
    if (b2 <= a) return [pointAt(a)];
    const out = [pointAt(a)];
    for (let i = 0; i < pts.length; i++) if (at2[i] > a && at2[i] < b2) out.push(pts[i]);
    out.push(pointAt(b2));
    return out;
  }
  return { points: pts, at: at2, length, links, d: waypoints.length > 1 ? curve(waypoints, false) : "", pointAt, part };
}
function walk(graph, fromSet, toSet, cost) {
  const far = /* @__PURE__ */ new Map(), came = /* @__PURE__ */ new Map(), open = new Set(fromSet);
  for (const k2 of fromSet) far.set(k2, 0);
  while (open.size) {
    let at2 = null, best = Infinity;
    for (const k2 of open) {
      const d = far.get(k2);
      if (d < best) {
        best = d;
        at2 = k2;
      }
    }
    if (at2 == null) break;
    if (toSet.has(at2)) {
      const way = [at2];
      for (let p = came.get(at2); p != null; p = came.get(p)) way.push(p);
      return way.reverse();
    }
    open.delete(at2);
    const node = graph.get(at2);
    if (!node) continue;
    for (const next of node.edges) {
      if (!graph.has(next)) continue;
      const d = best + cost(at2, next);
      if (d < (far.get(next) ?? Infinity)) {
        far.set(next, d);
        came.set(next, at2);
        open.add(next);
      }
    }
  }
  for (const k2 of fromSet) return [k2];
  return [];
}
function layout(w, h, devices) {
  w = Math.max(140, w);
  h = Math.max(110, h);
  const capacity = Math.max(1, ...devices.map((d) => d.cells.length));
  const pattern = comb.slice();
  for (let radius = 2; pattern.length < capacity; radius++) {
    for (let q2 = -radius; q2 <= radius; q2++) for (let t = -radius; t <= radius; t++)
      if (Math.max(Math.abs(q2), Math.abs(t), Math.abs(q2 + t)) === radius && !pattern.some(([a, b2]) => a === q2 && b2 === t)) pattern.push([q2, t]);
  }
  const r = Math.min(capacity > 10 ? Math.min(w, h - 34) / (3 * Math.sqrt(capacity)) : Infinity, devices.length > 2 ? Math.max(10, Math.min(w, h) / (6 * Math.sqrt(devices.length))) : Infinity, clamp(22, Math.min(w / 15.2, h / 10), 50), Math.max(12, Math.min(w / 8, h / 15)));
  const dx = Math.sqrt(3) * r, dy = r * 1.5, all = [];
  for (let j2 = -1; j2 <= h / dy + 1; j2++) for (let i = -1; i <= w / dx + 1; i++) all.push({ x: (i + Math.abs(j2 % 2) * 0.5) * dx, y: j2 * dy });
  const graph = /* @__PURE__ */ new Map();
  const ensure = (p) => {
    const k2 = ckey(p);
    if (!graph.has(k2)) graph.set(k2, { p, edges: /* @__PURE__ */ new Set(), devices: /* @__PURE__ */ new Set() });
    return k2;
  };
  for (const { x: x2, y: y2 } of all) {
    const six = corners(x2, y2, r).map(ensure);
    for (let k2 = 0; k2 < 6; k2++) {
      const a = six[k2], b2 = six[(k2 + 1) % 6];
      graph.get(a).edges.add(b2);
      graph.get(b2).edges.add(a);
    }
  }
  const taken = [], cellMap = /* @__PURE__ */ new Map(), cornersOf = /* @__PURE__ */ new Map(), nests = [];
  const groups = devices.map((dev, i) => {
    const angle = 2 * Math.PI * i / devices.length;
    const [a, b2] = positions[Math.min(devices.length, positions.length) - 1]?.[i % Math.min(devices.length, positions.length)] || [0.5 + 0.48 * Math.cos(angle), 0.5 + 0.48 * Math.sin(angle)];
    const offsets = pattern.slice(0, dev.cells.length).map(([q2, t]) => ({ x: dx * (q2 + t / 2), y: dy * t }));
    const avg = (k2) => offsets.reduce((s, p) => s + p[k2], 0) / offsets.length;
    const tx = (0.5 + (a - 0.5) * 0.62) * w - avg("x"), ty = (0.5 + (b2 - 0.5) * 0.62) * h - avg("y");
    const dist = (p) => Math.hypot(p.x - tx, p.y - ty);
    const inside = ({ x: x2, y: y2 }) => x2 > r + 3 && x2 < w - r - 3 && y2 > r && y2 < h - r - 30;
    const free = ({ x: x2, y: y2 }) => taken.every((p) => Math.hypot(x2 - p.x, y2 - p.y) > r * 2.6 && (Math.abs(y2 - p.y) > r * 2.5 || Math.abs(x2 - p.x) > r * 3));
    const order = [...all].sort((a2, b3) => dist(a2) - dist(b3));
    const cellsAt = (p) => offsets.map((t) => ({ x: p.x + t.x, y: p.y + t.y }));
    const pick = order.find((p) => cellsAt(p).every((t) => inside(t) && free(t))) || order.find((p) => cellsAt(p).every(inside)) || order[0];
    const cells = cellsAt(pick).map((pos, idx) => {
      const key = dev.cells[idx]?.key ?? i + ":" + idx;
      const six = corners(pos.x, pos.y, r).map(ensure);
      for (const ck of six) graph.get(ck).devices.add(i);
      cornersOf.set(key, six);
      cellMap.set(key, { x: pos.x, y: pos.y, d: i, i: idx, key });
      return { ...pos, key };
    });
    taken.push(...cells);
    const cx = cells.reduce((s, p) => s + p.x, 0) / cells.length, cy = cells.reduce((s, p) => s + p.y, 0) / cells.length;
    const reach = Math.max(0, ...cells.map((c) => Math.hypot(c.x - cx, c.y - cy))) + r * 2.3;
    nests.push({ x: cx, y: cy, reach });
    const low = Math.max(...cells.map((c) => c.y)), lower = cells.filter((c) => c.y === low);
    return { cells, x: clamp(66, lower.reduce((s, p) => s + p.x, 0) / lower.length, w - 66), y: low + r + 14 };
  });
  const ghosts = [];
  for (const { x: x2, y: y2 } of all) {
    const d = Math.min(...taken.map((c) => Math.hypot(c.x - x2, c.y - y2)));
    if (d > 1 && d < 8 * r) {
      const edge = clamp(0, (y2 + 6) / 60, 1) * clamp(0, (h + 4 - y2) / 60, 1);
      ghosts.push({ x: x2, y: y2, edge, fade: Math.max(0, 1 - d / (6 * r)) * edge });
    }
  }
  const linkOf = /* @__PURE__ */ new Map(), links = [];
  const named = (pa, pb) => [0, 0.25, 0.5, 0.75, 1].some((t) => {
    const [x2, y2] = mid(pa, pb, t);
    return groups.some((g) => Math.abs(g.x - x2) < 48 && Math.abs(g.y - y2) < 12);
  });
  const combOf = (di) => new Set(groups[di].cells.flatMap((c) => cornersOf.get(c.key) || []));
  for (let di = 1; di < groups.length; di++) {
    const idx = links.length;
    const from = nests[0], to = nests[di], lx = to.x - from.x, ly = to.y - from.y, llen = Math.max(1, Math.hypot(lx, ly));
    const way = walk(graph, combOf(0), combOf(di), (v2, u) => {
      const nv = graph.get(v2), nu = graph.get(u), ax = nu.p[0] - from.x, ay = nu.p[1] - from.y;
      const off = Math.abs(lx * ay - ly * ax) / llen;
      let c = 1 + off * 0.03;
      if (named(nv.p, nu.p)) c += 30;
      if (linkOf.has(ekey(v2, u))) c += 3;
      for (const dev of nu.devices) if (dev !== 0 && dev !== di) {
        c += 5;
        break;
      }
      if (nu.p[0] < 6 || nu.p[0] > w - 6 || nu.p[1] < 2 || nu.p[1] > h - 2) c += 20;
      return c;
    });
    for (let k2 = 1; k2 < way.length; k2++) {
      const ek = ekey(way[k2 - 1], way[k2]);
      if (!linkOf.has(ek)) linkOf.set(ek, idx);
    }
    links.push(makePath(way.map((k2) => graph.get(k2).p), /* @__PURE__ */ new Set([idx])));
  }
  const routes = /* @__PURE__ */ new Map();
  function route(fromKey, toKey) {
    if (!fromKey || !toKey || fromKey === toKey) return null;
    const rk = fromKey + "\0" + toKey;
    if (routes.has(rk)) return routes.get(rk);
    const a = cornersOf.get(fromKey), b2 = cornersOf.get(toKey);
    if (!a?.length || !b2?.length) return null;
    const bSet = new Set(b2), touching = a.some((k2) => bSet.has(k2));
    const aSet = new Set(a);
    const startSet = touching ? new Set(a.filter((k2) => !bSet.has(k2))) : aSet;
    const endSet = touching ? new Set(b2.filter((k2) => !aSet.has(k2))) : bSet;
    const way = walk(graph, startSet.size ? startSet : aSet, endSet.size ? endSet : bSet, (v2, u) => {
      if (linkOf.has(ekey(v2, u))) return 0.25;
      return graph.get(v2).devices.size && graph.get(u).devices.size ? 1 : 7;
    });
    const usedLinks = /* @__PURE__ */ new Set();
    for (let k2 = 1; k2 < way.length; k2++) {
      const li = linkOf.get(ekey(way[k2 - 1], way[k2]));
      if (li != null) usedLinks.add(li);
    }
    const path = makePath(way.map((k2) => graph.get(k2).p), usedLinks);
    routes.set(rk, path);
    return path;
  }
  return {
    width: w,
    height: h,
    r,
    groups,
    ghosts,
    nests,
    cells: cellMap,
    links,
    route,
    link: links.map((l3) => l3.d).filter(Boolean).join(" "),
    unit: curve(corners(0, 0, 21.5), true),
    hex: curve(corners(0, 0, r * 0.94), true)
  };
}

// motion.js
var clamp2 = (a, n, b2) => Math.max(a, Math.min(n, b2));
var RING_SPAN = 1500;
var FINISH_SPAN = 1600;
var KICK_SPAN = 420;
var NOTE_SPAN = 2200;
var SPEECH_SPAN = 3e3;
var NOTE_COOLDOWN = 6e3;
function makeDrop(path, to, start, span, caption, ask) {
  return {
    path,
    to,
    start,
    span,
    caption,
    ask,
    at(now) {
      const t = clamp2(0, (now - start) / span, 1);
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      return eased * path.length;
    }
  };
}
function createMotion({ onCaptions } = {}) {
  let now = 0, still = false, seq = 0;
  let drops = [], rings = [], captions = [];
  const heat = /* @__PURE__ */ new Map(), kicks = /* @__PURE__ */ new Map(), finished = /* @__PURE__ */ new Map(), levels2 = /* @__PURE__ */ new Map(), shown = /* @__PURE__ */ new Map(), captionEnds = /* @__PURE__ */ new Map(), noted = /* @__PURE__ */ new Map();
  function emitCaptions() {
    onCaptions?.(captions);
  }
  function addCaption(cell, text, note2) {
    if (!text) return;
    const id = cell + "@" + Math.round(now) + "#" + ++seq;
    const kept = captions.filter((c) => c.cell !== cell);
    if (kept.length > 1) kept.shift();
    const duration2 = note2 ? NOTE_SPAN : SPEECH_SPAN;
    captions = [...kept, { id, cell, text, note: note2, start: now, duration: duration2 }];
    const active = new Set(captions.map((c) => c.id));
    for (const k2 of captionEnds.keys()) if (!active.has(k2)) captionEnds.delete(k2);
    captionEnds.set(id, now + duration2);
    emitCaptions();
  }
  function touch(cell) {
    if (cell) kicks.set(cell, now);
  }
  function arrive(arrived) {
    if (!arrived.length) return;
    const doneSet = new Set(arrived);
    drops = drops.filter((d) => !doneSet.has(d));
    for (const drop of arrived) {
      touch(drop.to);
      rings.push({ cell: drop.to, start: now });
      if (drop.caption) addCaption(drop.to, drop.caption, false);
    }
  }
  function show(event, layout2) {
    if (!event || !layout2) return;
    touch(event.from);
    if (event.kind === "say") {
      const added = [];
      const targets = event.to || [];
      for (let i = 0; i < targets.length; i++) {
        const to = targets[i];
        if (!layout2.cells.has(to) || !layout2.cells.has(event.from)) continue;
        const path = layout2.route(event.from, to);
        if (!path || path.length <= 0) continue;
        const drop = makeDrop(path, to, now, Math.min(1500, 420 + path.length * 4.2), i === 0 ? event.headline || null : null, !!event.ask);
        drops.push(drop);
        added.push(drop);
      }
      if (still && added.length) arrive(added);
    } else if (event.kind === "done") {
      finished.set(event.from, now);
      rings.push({ cell: event.from, start: now });
    } else if (event.kind === "step" || event.kind === "claim") {
      addCaption(event.from, event.headline, true);
    } else if (event.kind === "need" || event.kind === "back" || event.kind === "trouble") {
      addCaption(event.from, event.headline, false);
    }
  }
  function note(cell, text) {
    if (!text || captions.length || drops.length || now - (noted.get(cell) ?? -1e9) < NOTE_COOLDOWN) return;
    noted.set(cell, now);
    addCaption(cell, text, true);
  }
  function tick(time, filled, picked) {
    const span = Math.max(0, Math.min(64, time - now));
    now = time;
    for (const [key, value] of filled) {
      const from = levels2.get(key);
      levels2.set(key, from == null || still ? value : from + (value - from) * (1 - Math.exp(-span / 320)));
      const target = picked == null || picked.has(key) ? 1 : 0.32;
      const was = shown.get(key) ?? target;
      shown.set(key, still ? target : was + (target - was) * (1 - Math.exp(-span / 110)));
    }
    for (const drop of drops) {
      for (const link of drop.path.links) heat.set(link, Math.min(1, (heat.get(link) ?? 0) + span / 400));
    }
    for (const [k2, v2] of heat) {
      const nv = v2 * Math.exp(-span / 1100);
      if (nv < 5e-3) heat.delete(k2);
      else heat.set(k2, nv);
    }
    const arrived = drops.filter((d) => now - d.start >= d.span);
    if (arrived.length) arrive(arrived);
    rings = rings.filter((r) => now - r.start <= RING_SPAN);
    let expired = false;
    for (const [id, end] of captionEnds) if (end < now) {
      captionEnds.delete(id);
      expired = true;
    }
    if (expired) {
      captions = captions.filter((c) => captionEnds.has(c.id));
      emitCaptions();
    }
  }
  function clear() {
    drops = [];
    rings = [];
    captionEnds.clear();
    if (captions.length) {
      captions = [];
      emitCaptions();
    }
  }
  function moving() {
    if (drops.length || rings.length || captionEnds.size) return true;
    for (const v2 of heat.values()) if (v2 > 0.02) return true;
    for (const t of kicks.values()) if (now - t < KICK_SPAN) return true;
    for (const t of finished.values()) if (now - t < FINISH_SPAN) return true;
    return false;
  }
  return {
    get now() {
      return now;
    },
    set now(v2) {
      now = v2;
    },
    get still() {
      return still;
    },
    set still(v2) {
      still = !!v2;
    },
    get drops() {
      return drops;
    },
    get rings() {
      return rings;
    },
    get heat() {
      return heat;
    },
    get captions() {
      return captions;
    },
    level: (cell) => levels2.get(cell) ?? 0,
    shown: (cell) => shown.get(cell) ?? 1,
    kick: (cell) => Math.sin(Math.PI * clamp2(0, (now - (kicks.get(cell) ?? -1e9)) / KICK_SPAN, 1)),
    finish: (cell) => Math.sin(Math.PI * Math.sqrt(clamp2(0, (now - (finished.get(cell) ?? -1e9)) / FINISH_SPAN, 1))),
    moving,
    touch,
    show,
    note,
    tick,
    clear
  };
}

// hive-map.jsx
var { useEffect: useEffect2, useLayoutEffect, useMemo: useMemo2, useRef: useRef3, useState: useState4 } = React5;
var clamp3 = (a, n, b2) => Math.max(a, Math.min(n, b2));
var rgba = ([r, g, b2], a) => `rgba(${r},${g},${b2},${clamp3(0, a, 1).toFixed(4)})`;
function tintFor(dark) {
  return dark ? {
    dark: true,
    honey: [240, 181, 72],
    accent: [158, 184, 255],
    ink: [194, 199, 211],
    ghost: [190, 205, 255],
    cell: "rgba(62,70,94,0.96)",
    plate: "rgba(255,255,255,0.055)",
    rim: "rgba(255,255,255,0.13)",
    shadow: "rgba(0,0,0,0.36)",
    solid: "#2e3340"
  } : {
    dark: false,
    honey: [217, 147, 26],
    accent: [73, 104, 187],
    ink: [81, 89, 106],
    ghost: [66, 90, 160],
    cell: "rgba(255,255,255,0.97)",
    plate: "rgba(255,255,255,0.52)",
    rim: "rgba(80,100,160,0.18)",
    shadow: "rgba(50,70,144,0.16)",
    solid: "#f9faff"
  };
}
function sizeCanvas(canvas, w, h) {
  if (!canvas) return null;
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const cw = Math.max(1, Math.round(w * dpr)), ch = Math.max(1, Math.round(h * dpr));
  if (canvas.width !== cw || canvas.height !== ch) {
    canvas.width = cw;
    canvas.height = ch;
  }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  return ctx;
}
function strokePolyline(ctx, pts) {
  if (!pts || pts.length < 2) return;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.stroke();
}
function paintGround(canvas, model, tint) {
  const ctx = sizeCanvas(canvas, model.width, model.height);
  if (!ctx) return;
  const r = model.r;
  for (const nest of model.nests) {
    const grad = ctx.createRadialGradient(nest.x, nest.y, 0, nest.x, nest.y, nest.reach);
    grad.addColorStop(0, rgba(tint.honey, tint.dark ? 0.13 : 0.17));
    grad.addColorStop(0.55, rgba(tint.honey, tint.dark ? 0.05 : 0.07));
    grad.addColorStop(1, rgba(tint.honey, 0));
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(nest.x, nest.y, nest.reach, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.lineWidth = 0.9;
  for (const g of model.ghosts) {
    const alpha = (tint.dark ? 0.085 : 0.11) * g.fade;
    if (alpha <= 0.01) continue;
    traceHex(ctx, g.x, g.y, r - 3);
    ctx.strokeStyle = rgba(tint.ghost, alpha);
    ctx.stroke();
  }
  if (model.links.length) {
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = rgba(tint.ghost, tint.dark ? 0.22 : 0.24);
    for (const link of model.links) strokePolyline(ctx, link.points);
  }
  for (const pos of model.cells.values()) {
    traceHex(ctx, pos.x, pos.y, r + 2.5, 0.2);
    ctx.fillStyle = tint.plate;
    ctx.fill();
    ctx.save();
    ctx.shadowColor = tint.shadow;
    ctx.shadowBlur = 9;
    ctx.shadowOffsetY = 3;
    traceHex(ctx, pos.x, pos.y, r - 3);
    ctx.fillStyle = tint.cell;
    ctx.fill();
    ctx.restore();
  }
}
function paintUnder(canvas, model, tint, motion, devices, pickedKey, mates, hoverKey) {
  const ctx = sizeCanvas(canvas, model.width, model.height);
  if (!ctx) return;
  const r = model.r, now = motion.now;
  if (motion.rings.length && !motion.still) {
    ctx.lineWidth = 1;
    for (const g of model.ghosts) {
      let glow = 0;
      for (const ring of motion.rings) {
        const from = model.cells.get(ring.cell);
        if (!from) continue;
        const age = (now - ring.start) / RING_SPAN;
        if (age < 0 || age > 1) continue;
        const off = (Math.hypot(g.x - from.x, g.y - from.y) - age * r * 6) / r;
        glow += Math.exp(-off * off) * (1 - age) * 0.55 * g.edge;
      }
      if (glow < 0.02) continue;
      traceHex(ctx, g.x, g.y, r - 3);
      ctx.fillStyle = rgba(tint.honey, Math.min(1, glow * 0.22));
      ctx.fill();
      ctx.strokeStyle = rgba(tint.honey, Math.min(0.7, glow * 0.8));
      ctx.stroke();
    }
  }
  ctx.lineWidth = 2.2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const [index, heat] of motion.heat) {
    if (heat > 0.02 && model.links[index]) {
      ctx.strokeStyle = rgba(tint.honey, heat * 0.55);
      strokePolyline(ctx, model.links[index].points);
    }
  }
  if (pickedKey && model.cells.has(pickedKey) && mates.size) {
    ctx.lineWidth = 2;
    ctx.strokeStyle = rgba(tint.honey, 0.5);
    const shift = motion.still ? 0 : now / 60 % 9;
    for (const mate of mates) {
      if (!model.cells.has(mate)) continue;
      const way = model.route(pickedKey, mate);
      if (!way || way.length <= 0) continue;
      for (let at2 = shift; at2 < way.length; at2 += 9) strokePolyline(ctx, way.part(at2, Math.min(at2 + 2, way.length)));
    }
  }
  for (let d = 0; d < model.groups.length; d++) {
    const group = model.groups[d], dev = devices[d];
    if (!dev) continue;
    for (let i = 0; i < group.cells.length; i++) {
      const pos = group.cells[i], c = dev.cells[i];
      if (!c) continue;
      const clear = motion.shown(c.key), mine = pickedKey === c.key, hovered = hoverKey === c.key;
      const outer = r - 3 + motion.kick(c.key) * 2.6 + (mine ? 1.5 : hovered ? 1.2 : 0);
      ctx.save();
      ctx.globalAlpha = clear;
      traceHex(ctx, pos.x, pos.y, outer);
      ctx.fillStyle = tint.cell;
      ctx.fill();
      const level = motion.level(c.key), full = motion.finish(c.key);
      if (level > 0.01 || full > 0) {
        ctx.save();
        ctx.clip();
        if (level > 0.01) {
          const top = pos.y + outer - level * outer * 2;
          ctx.beginPath();
          ctx.moveTo(pos.x - outer, pos.y + outer);
          for (let x2 = -outer; x2 <= outer + 4; x2 += 4) {
            const wave = motion.still ? 0 : Math.sin(x2 / 8 + now / 520 + pos.x) * 1.5;
            ctx.lineTo(pos.x + Math.min(outer, x2), top + wave);
          }
          ctx.lineTo(pos.x + outer, pos.y + outer);
          ctx.closePath();
          ctx.fillStyle = rgba(tint.honey, 0.28);
          ctx.fill();
        }
        if (full > 0) {
          traceHex(ctx, pos.x, pos.y, outer);
          ctx.fillStyle = rgba(tint.honey, 0.75 * full);
          ctx.fill();
        }
        ctx.restore();
      }
      traceHex(ctx, pos.x, pos.y, outer);
      ctx.lineWidth = mine ? 2 : 0.9;
      ctx.lineCap = "round";
      ctx.strokeStyle = mine ? rgba(tint.accent, 1) : tint.rim;
      ctx.stroke();
      if (c.busy && !c.waiting) {
        const perim = outer * 5.739, from = motion.still ? 0 : now / 26 % perim;
        traceHex(ctx, pos.x, pos.y, outer);
        ctx.setLineDash([perim * 0.2, perim * 0.8]);
        ctx.lineDashOffset = -from;
        ctx.lineWidth = 2;
        ctx.strokeStyle = rgba(tint.honey, 0.95);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();
    }
  }
}
function paintOver(canvas, model, tint, motion, devices) {
  const ctx = sizeCanvas(canvas, model.width, model.height);
  if (!ctx) return;
  const r = model.r, now = motion.now;
  for (let d = 0; d < model.groups.length; d++) {
    const group = model.groups[d], dev = devices[d];
    if (!dev) continue;
    for (let i = 0; i < group.cells.length; i++) {
      const pos = group.cells[i], c = dev.cells[i];
      if (!c) continue;
      const clear = motion.shown(c.key);
      if (c.asked && !c.waiting) {
        for (let k2 = 0; k2 < 3; k2++) {
          const beat = ((now / 1400 - k2 * 0.16) % 1 + 1) % 1;
          const up = beat < 0.4 && !motion.still ? Math.sin(beat / 0.4 * Math.PI) : 0;
          ctx.beginPath();
          ctx.arc(pos.x - 6 + k2 * 6, pos.y + r * 0.52 - up * 2, 1.8, 0, Math.PI * 2);
          ctx.fillStyle = rgba(tint.ink, clear * (0.5 + 0.5 * up));
          ctx.fill();
        }
      }
      if (c.waiting) {
        const cx = pos.x + r * 0.63, cy = pos.y - r * 0.53, beat = motion.still ? 1 : now % 1800 / 1800;
        if (!motion.still) {
          ctx.beginPath();
          ctx.arc(cx, cy, 6 + beat * 7, 0, Math.PI * 2);
          ctx.fillStyle = rgba(tint.accent, clear * (1 - beat) * 0.35);
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(cx, cy, 6.8, 0, Math.PI * 2);
        ctx.fillStyle = rgba(tint.accent, clear);
        ctx.fill();
        ctx.save();
        ctx.globalAlpha = clear;
        ctx.fillStyle = tint.solid;
        ctx.font = "700 10px -apple-system,BlinkMacSystemFont,sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("?", cx, cy + 0.5);
        ctx.restore();
      }
    }
  }
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const drop of motion.drops) {
    const dist = drop.at(now), head = drop.path.pointAt(dist);
    for (let i = 0; i < 9; i++) {
      const to = Math.max(0, dist - i * 4.6);
      if (to <= 0) break;
      const seg = drop.path.part(Math.max(0, to - 4), to);
      if (seg.length < 2) continue;
      ctx.lineWidth = 3.4 - i * 0.2;
      ctx.strokeStyle = rgba(tint.honey, 0.85 * Math.pow(1 - i / 9, 1.5));
      strokePolyline(ctx, seg);
    }
    const glow = ctx.createRadialGradient(head[0], head[1], 1, head[0], head[1], 10.5);
    glow.addColorStop(0, rgba(tint.honey, 0.6));
    glow.addColorStop(0.48, rgba(tint.honey, 0.24));
    glow.addColorStop(1, rgba(tint.honey, 0));
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(head[0], head[1], 10.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(head[0], head[1], 3.6, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = rgba(tint.honey, 1);
    ctx.stroke();
  }
}
function Captions({ captions, model }) {
  if (!captions.length) return null;
  const r = model.r, w = model.width, h = model.height, width = 168;
  const positions2 = [...model.cells.values()];
  return /* @__PURE__ */ React5.createElement("div", { className: "go-captions", "aria-hidden": "true" }, captions.map((c) => {
    const at2 = model.cells.get(c.cell);
    if (!at2) return null;
    const crowded = (side) => positions2.some((other) => {
      const dx = Math.abs(other.x - at2.x), dy = (other.y - at2.y) * side;
      return dx < width / 2 + r * 0.6 && dy > r * 0.5 && dy < r * 3;
    });
    const below = at2.y < r * 2.6 || crowded(-1) && !crowded(1);
    const left = clamp3(4, at2.x - width / 2, Math.max(4, w - width - 4));
    const align = clamp3(0, (at2.x - left) / width, 1);
    const justify = align < 0.33 ? "flex-start" : align > 0.67 ? "flex-end" : "center";
    const style = below ? { left, width, top: at2.y + r + 5, justifyContent: justify } : { left, width, bottom: h - at2.y + r + 3, justifyContent: justify };
    return /* @__PURE__ */ React5.createElement("div", { key: c.id, className: "go-capslot", style }, /* @__PURE__ */ React5.createElement("span", { className: "go-caption" + (c.note ? " note" : ""), style: { "--cap-ms": c.duration + "ms" } }, c.text));
  }));
}
var useBox = () => {
  const ref = useRef3(null), [box, set] = useState4({ width: 345, height: 630 });
  useLayoutEffect(() => {
    const ro = new ResizeObserver(([entry]) => set(entry.contentRect));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, box];
};
var fillFor = (c) => c.task ? clamp3(0, ((c.task.step || 0) + 0.35) / (Math.max(1, c.task.steps?.length || 1) + 0.35), 1) : 0;
function HiveCanvas({ devices, rooms, pick, setPick, enter, head, theme, A: A3, I: I3 }) {
  const [ref, { width: w, height: h }] = useBox();
  const groundRef = useRef3(null), underRef = useRef3(null), overRef = useRef3(null);
  const [captions, setCaptions] = useState4([]);
  const [sysDark, setSysDark] = useState4(() => typeof matchMedia === "function" && matchMedia("(prefers-color-scheme: dark)").matches);
  const motionRef = useRef3(null);
  if (!motionRef.current) motionRef.current = createMotion({ onCaptions: setCaptions });
  const motion = motionRef.current;
  useEffect2(() => {
    if (typeof matchMedia !== "function") return;
    const mqDark = matchMedia("(prefers-color-scheme: dark)");
    const mqMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const onDark = () => setSysDark(mqDark.matches);
    const onMotion = () => {
      motion.still = mqMotion.matches;
      wakeRef.current?.();
    };
    motion.still = mqMotion.matches;
    mqDark.addEventListener?.("change", onDark);
    mqMotion.addEventListener?.("change", onMotion);
    return () => {
      mqDark.removeEventListener?.("change", onDark);
      mqMotion.removeEventListener?.("change", onMotion);
    };
  }, []);
  const dark = theme === "dark" || theme !== "light" && sysDark;
  const tint = useMemo2(() => tintFor(dark), [dark]);
  const geometryKey = devices.map((d) => d.cells.map((c) => c.key).join(",")).join("|");
  const model = useMemo2(() => layout(w, h, devices), [w, h, geometryKey]);
  const events = useMemo2(() => mapEvents(rooms, devices), [rooms, devices]);
  const selected = pick && pick.i != null ? devices[pick.d]?.cells[pick.i] : null;
  const pickedKey = selected?.key || null;
  const mates = useMemo2(() => pickedKey ? matesOf(rooms, devices, pickedKey) : /* @__PURE__ */ new Set(), [rooms, devices, pickedKey]);
  const related = selected?.room ? rooms.find((r) => r.id === selected.room) : null;
  const stateRef = useRef3({});
  stateRef.current = { model, tint, devices, pickedKey, mates };
  const hoverRef = useRef3(null), rafRef = useRef3(0), lastFrameRef = useRef3(0), settledRef = useRef3(900);
  const seenRef = useRef3(null), prevHeadRef = useRef3(head), prevDoingRef = useRef3(/* @__PURE__ */ new Map()), prevPickRef = useRef3(null);
  const paintFrame = () => {
    const s = stateRef.current;
    paintUnder(underRef.current, s.model, s.tint, motion, s.devices, s.pickedKey, s.mates, hoverRef.current);
    paintOver(overRef.current, s.model, s.tint, motion, s.devices);
  };
  const wake = () => {
    settledRef.current = motion.now + 900;
    if (rafRef.current) return;
    lastFrameRef.current = performance.now();
    const loop = (ts) => {
      const dt2 = Math.max(0, Math.min(64, ts - lastFrameRef.current));
      lastFrameRef.current = ts;
      const s = stateRef.current;
      const allCells = s.devices.flatMap((d) => d.cells);
      const filled = new Map(allCells.map((c) => [c.key, fillFor(c)]));
      const pickedSet = s.pickedKey ? /* @__PURE__ */ new Set([s.pickedKey, ...s.mates]) : null;
      motion.tick(motion.now + dt2, filled, pickedSet);
      paintFrame();
      const works = !motion.still && allCells.some((c) => c.busy || c.waiting || c.asked);
      if (works || s.pickedKey || motion.moving() || motion.now < settledRef.current) {
        rafRef.current = requestAnimationFrame(loop);
      } else {
        rafRef.current = 0;
      }
    };
    rafRef.current = requestAnimationFrame(loop);
  };
  const wakeRef = useRef3(wake);
  wakeRef.current = wake;
  useEffect2(() => () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
  }, []);
  useLayoutEffect(() => {
    paintGround(groundRef.current, model, tint);
    const allCells = devices.flatMap((d) => d.cells);
    const filled = new Map(allCells.map((c) => [c.key, fillFor(c)]));
    const pickedSet = pickedKey ? /* @__PURE__ */ new Set([pickedKey, ...mates]) : null;
    motion.tick(motion.now, filled, pickedSet);
    paintFrame();
  }, [model, tint]);
  useEffect2(() => {
    if (seenRef.current === null) {
      seenRef.current = new Set(events.map((e) => e.id));
      for (const c of devices.flatMap((d) => d.cells)) if (c.doing) prevDoingRef.current.set(c.key, c.doing);
      prevHeadRef.current = head;
      wake();
      return;
    }
    const seen = seenRef.current;
    const fresh = events.filter((e) => !seen.has(e.id));
    const back = head > 0 && (prevHeadRef.current === 0 || head < prevHeadRef.current) || events.length < seen.size;
    if (back) motion.clear();
    else if (fresh.length > 0 && fresh.length <= 6) {
      for (const e of fresh) motion.show(e, model);
    }
    if (!back) {
      const nextDoing = /* @__PURE__ */ new Map();
      for (const c of devices.flatMap((d) => d.cells)) {
        if (c.doing) {
          nextDoing.set(c.key, c.doing);
          if (prevDoingRef.current.get(c.key) !== c.doing) motion.note(c.key, c.doing);
        }
      }
      prevDoingRef.current = nextDoing;
    }
    if (back || fresh.length > 0) seenRef.current = new Set(events.map((e) => e.id));
    prevHeadRef.current = head;
    if (pickedKey && pickedKey !== prevPickRef.current) motion.touch(pickedKey);
    prevPickRef.current = pickedKey;
    wake();
  }, [events, devices, head, pickedKey, model]);
  const close = () => setPick(null);
  return /* @__PURE__ */ React5.createElement("div", { ref, className: "go-map", onClick: close }, /* @__PURE__ */ React5.createElement("canvas", { ref: groundRef, className: "go-layer", "aria-hidden": "true" }), /* @__PURE__ */ React5.createElement("canvas", { ref: underRef, className: "go-layer", "aria-hidden": "true" }), model.groups.map(({ cells, x: x2, y: y2 }, d) => {
    const dev = devices[d], n = dev.cells.filter((c) => c.busy).length, wait = dev.cells.some((c) => c.waiting);
    return /* @__PURE__ */ React5.createElement(React5.Fragment, { key: d }, cells.map(({ x: x3, y: y3 }, i) => {
      const c = dev.cells[i], r = model.r, hot = c.busy, task = c.task, is = pick && pick.d === d && pick.i === i;
      const dim = pickedKey && !is && !mates.has(c.key);
      const title = name(c.agent) + " \xB7 " + dev.label + (c.room ? " \xB7 " + rooms.find((item) => item.id === c.room)?.title : "") + (task ? " \xB7 " + task.title : "");
      return /* @__PURE__ */ React5.createElement(
        "button",
        {
          key: c.key,
          className: "go-cell" + (hot ? " hot" : "") + (is ? " picked" : "") + (c.asked && !c.waiting ? " asked" : ""),
          "aria-label": title,
          title,
          onMouseEnter: () => {
            hoverRef.current = c.key;
            wake();
          },
          onMouseLeave: () => {
            if (hoverRef.current === c.key) {
              hoverRef.current = null;
              wake();
            }
          },
          onClick: (e) => {
            e.stopPropagation();
            motion.touch(c.key);
            wake();
            if (is && related) enter(related.id);
            else setPick(is ? null : { d, i });
          },
          style: { left: x3, top: y3, width: 2 * r, height: 2 * r, opacity: dim ? 0.32 : 1 }
        },
        /* @__PURE__ */ React5.createElement(A3, { id: c.agent, size: r * 0.92, plain: true })
      );
    }), /* @__PURE__ */ React5.createElement("button", { className: "go-device", style: { left: x2, top: y2 }, onClick: (e) => {
      e.stopPropagation();
      setPick({ d });
    } }, /* @__PURE__ */ React5.createElement(I3, { k: "device", size: 14 }), dev.label, n > 0 && /* @__PURE__ */ React5.createElement("strong", null, n, " \u5728\u5FD9"), wait && /* @__PURE__ */ React5.createElement("i", { className: "dot" })));
  }), /* @__PURE__ */ React5.createElement("canvas", { ref: overRef, className: "go-layer go-over", "aria-hidden": "true" }), /* @__PURE__ */ React5.createElement(Captions, { captions, model }));
}

// panel.jsx
var { useEffect: useEffect3, useLayoutEffect: useLayoutEffect2, useMemo: useMemo3, useRef: useRef4, useState: useState5 } = React6;
var paths = {
  hive: "M9 9 12 7l3 2v4l-3 2-3-2zM12 15v2H6m6 0h6M12 7V5M6 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0m16 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0M14 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0M9 10 6 8m0-1a2 2 0 1 1-4 0 2 2 0 1 1 4 0m9 3 3-2m4-1a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
  chat: "M3 4h14v11H7l-4 4zM17 9h5v12l-4-4h-7v-2",
  device: "M4 16V5h16v11M2 17h20v2H2zm8-9h4",
  agent: "M2 10h5v5H2zm13-7h6v6h-6zm0 12h6v6h-6zM7 12h4m4-6h-4v12h4",
  user: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M16 11a4 4 0 1 1-8 0 4 4 0 1 1 8 0M5 19q7-8 14 0",
  panel: "M3 4h18v16H3zm5 0v16",
  search: "M17 17l4 4M19 11a8 8 0 1 1-16 0 8 8 0 1 1 16 0",
  plus: "M4 12h16M12 4v16",
  back: "M20 12H4m7-7-7 7 7 7",
  cross: "M6 6l12 12m0-12L6 18",
  settings: "M10 2h4l1 3 3 1 2-1 2 4-2 2v3l2 2-2 3-3-1-2 1-1 3h-4l-1-3-3-1-2 1-2-3 2-2v-3L2 9l2-4 3 1 2-1zM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0",
  edit: "M12 4H4v16h16v-8M10 14l1-4 8-8 3 3-8 8z",
  down: "m5 9 7 7 7-7",
  right: "m9 5 7 7-7 7",
  up: "m5 15 7-7 7 7",
  send: "M12 20V4m-7 7 7-7 7 7",
  stop: "M6 6h12v12H6z",
  file: "M5 3h9l5 5v13H5zM14 3v6h5",
  check: "m5 12 5 5 9-10",
  shield: "m12 2 8 3v6q0 6-8 11-8-5-8-11V5z",
  dots: "M5 12h.3m6.5 0h.3m6.5 0h.3",
  folder: "M2 6h7l2 2h11v12H2z",
  refresh: "M20 8V3m0 5h-5m5 0a9 9 0 1 0 0 9"
};
function I2({ k: k2, size = 17 }) {
  return /* @__PURE__ */ React6.createElement("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: k2 === "dots" ? 3 : 1.75, strokeLinejoin: "round", strokeLinecap: "round", "aria-hidden": "true" }, /* @__PURE__ */ React6.createElement("path", { d: paths[k2] }));
}
function Btn({ k: k2, title, size, ...rest }) {
  return /* @__PURE__ */ React6.createElement("button", { "aria-label": title, title, ...rest }, /* @__PURE__ */ React6.createElement(I2, { k: k2, size }));
}
function A2({ id, size = 19, plain = false }) {
  const [abbr, tone] = { dsh: ["D", "#2458c6"], codex: ["C", "#157466"], claude: ["Cl", "#ae532e"], agy: ["A", "#6949ba"], pi: ["\u03C0", "#1c6283"], workbuddy: ["W", "#9b5618"] }[aid(id)] || [];
  return /* @__PURE__ */ React6.createElement("span", { "aria-hidden": "true", className: "go-av" + (plain ? " bare" : ""), style: { width: size, height: size, background: tone, color: abbr ? "white" : void 0, fontSize: size * 0.55, fontWeight: 700 } }, abbr || /* @__PURE__ */ React6.createElement(I2, { k: "user", size: size * 0.86 }));
}
function Meter({ tasks }) {
  if (!tasks.length) return null;
  return /* @__PURE__ */ React6.createElement("div", { className: "go-meter" }, tasks.map((t) => /* @__PURE__ */ React6.createElement("span", { key: t.id, "data-kind": t.state }, /* @__PURE__ */ React6.createElement("i", { style: { width: (t.state === "done" || t.state === "need" ? 100 : t.state === "doing" ? Math.max(10, 100 * (t.step || 0) / (t.steps?.length || 1)) : 0) + "%" } }))));
}
function StepList({ t }) {
  return /* @__PURE__ */ React6.createElement("div", { className: "go-steps" }, t.steps?.map((s, i) => /* @__PURE__ */ React6.createElement("span", { key: i, className: i < t.step ? "past" : i === (t.step || 0) && t.state === "doing" ? "active" : "" }, s)));
}
function Events({ rows, enter, now }) {
  return rows.map((e) => /* @__PURE__ */ React6.createElement("button", { className: "go-event", key: e.room + e.id, onClick: () => enter(e.room), title: e.message }, /* @__PURE__ */ React6.createElement(A2, { id: e.by }), !!e.to?.length && e.to[0] !== "you" && /* @__PURE__ */ React6.createElement(React6.Fragment, null, /* @__PURE__ */ React6.createElement(I2, { k: "right", size: 12 }), /* @__PURE__ */ React6.createElement(A2, { id: e.to[0] })), /* @__PURE__ */ React6.createElement("span", { className: "cut grow" }, e.roomTitle && /* @__PURE__ */ React6.createElement("b", null, e.roomTitle, " \xB7 "), e.message), /* @__PURE__ */ React6.createElement("small", null, ago(e.time, now))));
}
function Timeline({ events, now, head, setHead }) {
  const counts = Array(44).fill(0);
  for (const e of events) {
    const i = Math.min(43, Math.floor(44 * (1 - (now - e.time) / 36e5)));
    if (i >= 0) counts[i]++;
  }
  const active = useRef4(false);
  useEffect3(() => {
    if (!head) return;
    const tick = setInterval(() => {
      if (!active.current) setHead((t) => !t || t + 1e4 >= now ? 0 : t + 1e4);
    }, 100);
    return () => clearInterval(tick);
  }, [!!head, now]);
  function seek(e) {
    const box = e.currentTarget.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, (e.clientX - box.x) / box.width));
    setHead(p > 0.985 ? 0 : now - (1 - p) * 36e5);
  }
  return /* @__PURE__ */ React6.createElement("div", { className: "go-timeline glass" }, /* @__PURE__ */ React6.createElement("div", { className: "row" }, /* @__PURE__ */ React6.createElement("b", null, "\u6700\u8FD1 1 \u5C0F\u65F6"), /* @__PURE__ */ React6.createElement("span", { className: "grow" }), head ? /* @__PURE__ */ React6.createElement("button", { className: "chip on", onClick: () => setHead(0) }, ago(head, now), " \xB7 \u56DE\u5230\u73B0\u5728") : /* @__PURE__ */ React6.createElement("small", null, counts.reduce((a, b2) => a + b2, 0), " \u6761\u52A8\u6001")), /* @__PURE__ */ React6.createElement(
    "div",
    {
      className: "go-bars",
      title: "\u62D6\u52A8\u56DE\u770B\uFF0C\u677E\u5F00\u64AD\u653E",
      role: "slider",
      "aria-label": "\u56DE\u770B\u6700\u8FD1\u4E00\u5C0F\u65F6",
      "aria-valuemin": 0,
      "aria-valuemax": 60,
      "aria-valuenow": head ? Math.round(60 - (now - head) / 6e4) : 60,
      tabIndex: 0,
      onPointerDown: (e) => {
        active.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        seek(e);
      },
      onPointerMove: (e) => {
        if (active.current) seek(e);
      },
      onLostPointerCapture: () => active.current = false,
      onKeyDown: (e) => {
        if (e.key === "ArrowLeft") setHead(Math.max(now - 36e5, (head || now) - 6e4));
        if (e.key === "ArrowRight" || e.key === "End") setHead(e.key === "End" || head + 6e4 >= now ? 0 : head + 6e4);
      }
    },
    counts.map((v2, i) => /* @__PURE__ */ React6.createElement("i", { key: i, style: { height: v2 ? Math.min(26, 5 + v2 * 5) : 3, background: v2 ? "var(--gold)" : "var(--track)", opacity: head && i / 44 > 1 - (now - head) / 36e5 ? 0.22 : i === 43 ? 1 : 0.59 } })),
    head > 0 && /* @__PURE__ */ React6.createElement("em", { style: { left: (1 - (now - head) / 36e5) * 100 + "%" } })
  ));
}
function Honey({ devices, rows, allEvents, rooms, enter, now, head, setHead, newGroup, pick, setPick, theme }) {
  const selected = pick && pick.i != null ? devices[pick.d]?.cells[pick.i] : null;
  const device = pick && devices[pick.d];
  const related = selected?.room ? rooms.find((r) => r.id === selected.room) : null;
  const target = selected?.catalogId || selected?.agent;
  const close = () => setPick(null);
  return /* @__PURE__ */ React6.createElement("div", { className: "go-center" }, /* @__PURE__ */ React6.createElement(HiveCanvas, { ...{ devices, rooms, pick, setPick, enter, head, theme, A: A2, I: I2 } }), allEvents.length > 0 && /* @__PURE__ */ React6.createElement(Timeline, { ...{ events: allEvents, now, head, setHead } }), device && /* @__PURE__ */ React6.createElement("div", { className: "go-float glass" }, /* @__PURE__ */ React6.createElement("div", { className: "row" }, selected ? /* @__PURE__ */ React6.createElement(A2, { id: target, size: 36 }) : /* @__PURE__ */ React6.createElement(I2, { k: "device", size: 24 }), /* @__PURE__ */ React6.createElement("div", { className: "grow" }, /* @__PURE__ */ React6.createElement("b", null, selected ? name(target) : device.label), /* @__PURE__ */ React6.createElement("small", { className: "line" }, selected ? device.label + " \xB7 " + (selected.waiting ? "\u7B49\u4F60\u51B3\u5B9A" : selected.busy ? "\u5728\u5FD9" : "\u7A7A\u95F2") : device.cells.filter((c) => c.agent !== "you").length + " \u4E2A Agent")), related ? /* @__PURE__ */ React6.createElement("button", { className: "chip on", onClick: () => enter(related.id) }, "\u8FDB\u5165\u5BF9\u8BDD ", /* @__PURE__ */ React6.createElement(I2, { k: "right", size: 12 })) : target !== "you" && /* @__PURE__ */ React6.createElement("button", { className: "chip", onClick: () => newGroup(target) }, "\u62C9\u4E00\u4E2A\u7FA4"), /* @__PURE__ */ React6.createElement(Btn, { k: "cross", title: "\u5173\u95ED\u8BE6\u60C5", onClick: close })), selected?.task && /* @__PURE__ */ React6.createElement("div", { className: "go-inset" }, /* @__PURE__ */ React6.createElement("b", null, selected.task.title), /* @__PURE__ */ React6.createElement(StepList, { t: selected.task })), selected?.doing && /* @__PURE__ */ React6.createElement("p", null, selected.doing), !selected && /* @__PURE__ */ React6.createElement("div", { className: "row wrap" }, device.cells.map((c, i) => /* @__PURE__ */ React6.createElement("button", { key: i, className: "chip", onClick: () => setPick({ d: pick.d, i }) }, /* @__PURE__ */ React6.createElement(A2, { id: c.agent }), name(c.agent)))), /* @__PURE__ */ React6.createElement(Events, { rows: rows.filter((e) => !selected || (!related || e.room === related.id) && (e.by === selected.id || e.to?.includes(selected.id))).slice(0, 3), ...{ enter, now } })));
}
function Overview({ rooms, catalog, enter, newGroup, now, act, waiting, theme }) {
  const [head, setHead] = useState5(0), [pick, setPick] = useState5(null);
  const at2 = rewind(rooms, head), rows = activity(at2), devices = scene(at2, catalog);
  const cells = devices.flatMap((d) => d.cells).filter((c) => c.agent !== "you");
  const count = cells.filter((c) => c.busy).length;
  return /* @__PURE__ */ React6.createElement("div", { className: "go-overview" }, /* @__PURE__ */ React6.createElement("section", { className: "go-groups" }, /* @__PURE__ */ React6.createElement("div", { className: "go-heading" }, /* @__PURE__ */ React6.createElement("h2", null, "\u8702\u5DE2"), /* @__PURE__ */ React6.createElement("small", null, devices.length, " \u53F0\u8BBE\u5907 \xB7 ", cells.length, " \u4E2A Agent", count ? " \xB7 " + count + " \u4E2A\u5728\u5FD9" : "")), /* @__PURE__ */ React6.createElement("div", { className: "row go-label" }, /* @__PURE__ */ React6.createElement("b", { className: "grow" }, "\u7FA4"), /* @__PURE__ */ React6.createElement("small", null, at2.length || "")), /* @__PURE__ */ React6.createElement("div", { className: "scroll" }, at2.map((r) => {
    const need = r.tasks.find((t) => t.state === "need"), last = visibleEvents(r).findLast((e) => e.kind !== "note" && !e.direct);
    return /* @__PURE__ */ React6.createElement("button", { key: r.id, className: "glass go-group", onClick: () => enter(r.id) }, /* @__PURE__ */ React6.createElement("div", { className: "row" }, /* @__PURE__ */ React6.createElement("b", { className: "grow cut" }, r.title), /* @__PURE__ */ React6.createElement("small", null, ago(r.updated, now))), /* @__PURE__ */ React6.createElement(Meter, { tasks: r.tasks }), r.members.map((m2) => /* @__PURE__ */ React6.createElement("div", { key: m2.id, className: "row go-seat" }, /* @__PURE__ */ React6.createElement(A2, { id: m2.agent, size: 17 }), name(m2.agent), /* @__PURE__ */ React6.createElement("span", { className: "cut" }, m2.offline ? "\u79BB\u7EBF" : m2.asks.length || m2.waiting ? "\u7B49\u4F60\u51B3\u5B9A" : r.paused ? "\u6682\u505C" : holding(r, m2.id)?.title || (m2.busy ? "\u5728\u5FD9" : "\u7A7A\u95F2")))), /* @__PURE__ */ React6.createElement("div", { className: "go-last cut" }, pending(r) ? /* @__PURE__ */ React6.createElement("b", { className: "blue" }, "\u7B49\u4F60\uFF1A", need?.title || "\u6709\u8BF7\u6C42\u5F85\u5904\u7406") : last ? /* @__PURE__ */ React6.createElement(React6.Fragment, null, /* @__PURE__ */ React6.createElement("b", null, name(last.by)), "\xA0 ", last.message) : r.failed ? "\u6709\u6210\u5458\u672A\u63D0\u4EA4" : r.done ? "\u5DF2\u590D\u6838" : r.empty ? "\u7B49\u5F85\u9996\u6761\u4EFB\u52A1" : "\u51C6\u5907\u4E2D"));
  }), !at2.length && /* @__PURE__ */ React6.createElement("div", { className: "go-empty" }, head ? "\u8FD9\u4E2A\u65F6\u95F4\u8FD8\u6CA1\u6709\u7FA4" : "\u8FD8\u6CA1\u6709\u7FA4"), /* @__PURE__ */ React6.createElement("button", { className: "go-add", onClick: () => newGroup() }, /* @__PURE__ */ React6.createElement(I2, { k: "plus", size: 20 }), "\u62C9\u4E00\u4E2A\u7FA4"))), /* @__PURE__ */ React6.createElement(Honey, { ...{ devices, rooms: at2, pick, setPick, rows, enter, now, head, setHead, newGroup, theme, allEvents: activity(rooms) } }), /* @__PURE__ */ React6.createElement("section", { className: "go-news" }, /* @__PURE__ */ React6.createElement("div", { className: "go-label" }, /* @__PURE__ */ React6.createElement("b", null, "\u52A8\u6001")), /* @__PURE__ */ React6.createElement("div", { className: "scroll" }, !head && at2.filter(pending).map((r) => /* @__PURE__ */ React6.createElement("section", { key: r.id }, /* @__PURE__ */ React6.createElement("button", { className: "go-ref full cut", onClick: () => enter(r.id) }, r.title, " \u203A"), /* @__PURE__ */ React6.createElement(Pending, { r, busy: waiting, send: (op, b2) => act(op, { room: r.id, ...b2 }) }))), at2.flatMap((r) => r.members.filter((m2) => m2.busy || m2.waiting).map((m2) => /* @__PURE__ */ React6.createElement("button", { key: r.id + "-" + m2.id, className: "go-live full", onClick: () => {
    const match = (c) => c.room === r.id && c.id === m2.id;
    const d = devices.findIndex((device) => device.cells.some(match));
    if (d < 0) enter(r.id);
    else setPick({ d, i: devices[d].cells.findIndex(match) });
  } }, /* @__PURE__ */ React6.createElement("span", { className: "row" }, /* @__PURE__ */ React6.createElement(A2, { id: m2.agent }), /* @__PURE__ */ React6.createElement("b", null, name(m2.agent)), /* @__PURE__ */ React6.createElement("small", { className: "cut" }, r.title)), /* @__PURE__ */ React6.createElement("small", { className: "line cut" }, m2.waiting ? "\u7B49\u4F60\u51B3\u5B9A" : m2.doing || holding(r, m2.id)?.title || "\u5DE5\u4F5C\u4E2D")))), /* @__PURE__ */ React6.createElement(Events, { ...{ rows, enter, now } }), !rows.length && /* @__PURE__ */ React6.createElement("small", null, "\u8FD8\u6CA1\u6709\u52A8\u6001"))));
}
function Answer({ q: q2, options = [], free = true, send, busy: busy2 }) {
  const [v2, set] = useState5("");
  return /* @__PURE__ */ React6.createElement("div", { className: "go-inset" }, /* @__PURE__ */ React6.createElement("div", { className: "pre" }, q2), /* @__PURE__ */ React6.createElement("div", { className: "row wrap" }, options.map((o) => /* @__PURE__ */ React6.createElement("button", { className: "chip", key: o.id ?? o, disabled: busy2, onClick: () => send(o.id != null ? { option: o.id } : { text: o }) }, o.kind === "allow-once" ? "\u5141\u8BB8\u8FD9\u4E00\u6B21" : o.kind === "reject" ? "\u62D2\u7EDD" : o.label || o))), free && /* @__PURE__ */ React6.createElement("div", { className: "row" }, /* @__PURE__ */ React6.createElement("input", { className: "grow", value: v2, placeholder: "\u8F93\u5165\u56DE\u590D", onChange: (e) => set(e.target.value) }), /* @__PURE__ */ React6.createElement("button", { className: "chip on", disabled: busy2 || !v2.trim(), onClick: () => send({ text: v2 }) }, "\u56DE\u590D")));
}
function Pending({ r, send, busy: busy2 }) {
  const questions = r.tasks.filter((t) => t.state === "need");
  const asks = r.members.flatMap((m2) => m2.asks.map((a) => ({ m: m2, a })));
  if (!questions.length && !asks.length) return null;
  return /* @__PURE__ */ React6.createElement("div", { className: "go-pending glass scroll" }, /* @__PURE__ */ React6.createElement("b", { className: "blue" }, "\u7B49\u4F60\u51B3\u5B9A \xB7 ", asks.length + questions.length), asks.map(({ m: m2, a }) => /* @__PURE__ */ React6.createElement(Answer, { key: m2.id + a.id, q: [name(m2.agent), a.title, a.text].filter(Boolean).join("\n"), options: a.options, free: a.free, busy: !!busy2, send: (body) => send("ask", { ...body, member: m2.id, ask: a.id }) })), questions.map((t) => /* @__PURE__ */ React6.createElement(Answer, { key: t.id, q: name(t.who) + " \xB7 " + t.question, options: t.options, busy: !!busy2, send: (body) => send("answer", { ...body, task: t.id }) })));
}
function TaskBoard({ r, send, busy: busy2, openTask, setTask, setTarget, onAdd, collapsed, toggle, details, now }) {
  const done = r.tasks.filter((t) => t.state === "done").length;
  return /* @__PURE__ */ React6.createElement("div", { className: "go-board glass scroll" }, /* @__PURE__ */ React6.createElement("button", { className: "row full", "aria-expanded": !collapsed, onClick: toggle }, /* @__PURE__ */ React6.createElement("b", { className: "grow" }, "\u770B\u677F"), /* @__PURE__ */ React6.createElement("small", null, r.each ? "\u72EC\u7ACB\u4F5C\u7B54" : "\u4EFB\u52A1", " ", done, "/", r.tasks.length, r.failed ? " \xB7 " + r.failed + " \u672A\u63D0\u4EA4" : ""), /* @__PURE__ */ React6.createElement(I2, { k: collapsed ? "up" : "down", size: 14 })), /* @__PURE__ */ React6.createElement(Meter, { tasks: r.tasks }), (collapsed ? r.reviews.filter((x2) => x2.round === r.round).slice(-1) : r.reviews.filter((x2) => x2.round === r.round).reverse()).map((x2) => /* @__PURE__ */ React6.createElement(ReviewLine, { key: x2.id, ...{ r, x: x2, details } })), collapsed && r.tasks.filter((t) => ["need", "doing"].includes(t.state)).slice(0, 1).map((t) => /* @__PURE__ */ React6.createElement("button", { className: "go-ref full cut", key: t.id, onClick: () => details(t.who, t.id) }, name(t.who), " \xB7 ", t.state === "need" ? "\u7B49\u4F60\u51B3\u5B9A" : "\u8FDB\u884C\u4E2D", " \xB7 ", t.title)), blockers(r, now).map((note, i) => /* @__PURE__ */ React6.createElement("small", { className: "line", key: i }, note)), !collapsed && /* @__PURE__ */ React6.createElement(React6.Fragment, null, r.tasks.map((t) => {
    const finished = t.state === "done", who = r.members.find((m2) => m2.id === t.who);
    return /* @__PURE__ */ React6.createElement("div", { key: t.id, "data-task": t.id, className: "go-task" }, /* @__PURE__ */ React6.createElement("button", { className: "row full", "aria-expanded": t.id === openTask, title: t.title, onClick: () => setTask(openTask === t.id ? null : t.id) }, /* @__PURE__ */ React6.createElement("span", { className: "go-status " + t.state }, t.state === "failed" ? "!" : finished ? /* @__PURE__ */ React6.createElement(I2, { k: "check", size: 11 }) : t.state === "need" ? "?" : ""), /* @__PURE__ */ React6.createElement("span", { className: "grow cut " + (finished ? "strike" : "") }, r.each ? name(who?.agent || t.who) || t.title : t.title), /* @__PURE__ */ React6.createElement("small", { className: "cut" }, t.state === "failed" ? "\u672A\u63D0\u4EA4" : finished ? ago(t.time || r.updated) : t.state === "need" ? "\u7B49\u4F60\u51B3\u5B9A" : t.step ? t.step + "/" + t.steps.length : who?.doing || (!t.who ? "\u6CA1\u4EBA\u8BA4\u9886" : "")), t.who && /* @__PURE__ */ React6.createElement(A2, { id: who?.agent || t.who })), (openTask === t.id || t.state === "need") && /* @__PURE__ */ React6.createElement("div", { className: "go-taskbody" }, /* @__PURE__ */ React6.createElement("div", { className: "row wrap" }, t.who && /* @__PURE__ */ React6.createElement("button", { className: "chip on", onClick: () => details(t.who, t.id) }, "\u5904\u7406\u8BE6\u60C5"), t.since && /* @__PURE__ */ React6.createElement("small", null, duration(t.since, t.state === "doing" ? now : t.time))), !!t.steps?.length && /* @__PURE__ */ React6.createElement(StepList, { t }), !!(t.result || t.details) && /* @__PURE__ */ React6.createElement(Markdown, { text: t.result || t.details }), !!t.files?.length && /* @__PURE__ */ React6.createElement("div", { className: "pre small" }, t.files.map((path) => /* @__PURE__ */ React6.createElement("button", { className: "chip", key: path, disabled: !!busy2, onClick: () => send("file", { task: t.id, path }) }, "\u67E5\u770B ", path))), !finished && t.state !== "failed" && /* @__PURE__ */ React6.createElement(Assign, { ...{ r, t, send, busy: busy2 } }), t.who && /* @__PURE__ */ React6.createElement("button", { className: "chip on", onClick: () => setTarget(t.who) }, "\u8865\u4E00\u53E5\u7ED9 ", name(t.who)), !t.who && !t.details && /* @__PURE__ */ React6.createElement("small", null, "\u7B49\u5F85\u6210\u5458\u8BA4\u9886")));
  }), !r.tasks.length && /* @__PURE__ */ React6.createElement("small", { className: "line" }, "\u7B49\u5F85\u6210\u5458\u6DFB\u52A0\u4EFB\u52A1"), !r.each && /* @__PURE__ */ React6.createElement("button", { className: "row go-addtask", onClick: onAdd }, /* @__PURE__ */ React6.createElement(I2, { k: "plus" }), "\u52A0\u4E00\u4EF6\u4E8B")));
}
function repliesAfter(events, question) {
  const replies = [];
  for (const a of events.slice(events.indexOf(question) + 1)) {
    if (a.by === "you" && a.kind === "say") break;
    if (a.kind === "say" && !a.summary && a.to?.includes("you")) replies.push(a);
  }
  return replies;
}
function Speech({ e, r, now, pick, send, catalog, showDialog, details, force }) {
  const body = r.each && e.submission || e.message;
  const long = !e.summary && body.length > 600;
  const [expanded, expand] = useState5(false);
  useEffect3(() => {
    if (force) expand(true);
  }, [force]);
  const member = r.members.find((m2) => m2.id === e.by);
  const stamp = e.selection && modelText(catalog.find((a) => a.id === member?.agent), e.selection, true);
  const to = [].concat(e.to || []).filter((v2) => v2 !== "you"), mine = e.by === "you";
  const replies = mine && e.kind === "say" && !to.length && r.members.length > 1 ? repliesAfter(r.events, e) : [];
  const answer = r.each && e.submission;
  if (e.kind === "note" && !answer) return /* @__PURE__ */ React6.createElement("div", { className: "go-note" }, /* @__PURE__ */ React6.createElement("button", { disabled: !e.task && !r.reviews.some((x2) => x2.id === e.id), onClick: () => e.task ? pick(e.task, true) : details(e.by, null, e.id) }, /* @__PURE__ */ React6.createElement(A2, { id: e.by, size: 17 }), name(e.by), " ", e.message, stamp && /* @__PURE__ */ React6.createElement("small", null, " \xB7 ", stamp), e.state === "done" && /* @__PURE__ */ React6.createElement("span", null, " \xB7 ", ago(e.time, now))), e.submission && /* @__PURE__ */ React6.createElement("details", { className: "go-receipt" }, /* @__PURE__ */ React6.createElement("summary", null, "\u67E5\u770B\u63D0\u4EA4\u5185\u5BB9"), /* @__PURE__ */ React6.createElement(Markdown, { text: e.submission })), !!e.files?.length && /* @__PURE__ */ React6.createElement("div", { className: "row wrap" }, e.files.slice(0, 3).map((f2, i) => /* @__PURE__ */ React6.createElement("button", { className: "chip", key: i, title: f2, onClick: () => pick(e.task) }, /* @__PURE__ */ React6.createElement(I2, { k: "file", size: 13 }), f2.split("/").pop())), e.files.length > 3 && /* @__PURE__ */ React6.createElement("button", { className: "chip", onClick: () => pick(e.task) }, "+", e.files.length - 3)));
  return /* @__PURE__ */ React6.createElement("div", { className: "go-speech" + (mine ? " mine" : "") + (e.summary ? " synthesis" : "") }, answer && /* @__PURE__ */ React6.createElement("button", { className: "go-original", onClick: () => pick(e.task, true) }, "\u7B2C ", e.round, " \u8F6E \xB7 \u72EC\u7ACB\u63D0\u4EA4 \u203A"), e.start && r.each && /* @__PURE__ */ React6.createElement("small", null, "\u7B2C ", e.round, " \u8F6E \xB7 \u72EC\u7ACB\u4F5C\u7B54"), !mine && /* @__PURE__ */ React6.createElement("div", { className: "row" }, e.summary && /* @__PURE__ */ React6.createElement("b", { className: "blue" }, e.recap ? "\u6240\u9009\u56DE\u590D\u6C47\u603B" : r.each ? "\u7B2C " + e.round + " \u8F6E\u6C47\u603B" : "\u4EFB\u52A1\u6C47\u603B"), /* @__PURE__ */ React6.createElement("button", { className: "row go-speaker", title: "\u67E5\u770B\u6210\u5458\u4F1A\u8BDD", onClick: () => details(e.by, e.task, r.reviews.find((x2) => x2.event === e.id)?.id) }, /* @__PURE__ */ React6.createElement(A2, { id: e.by, size: 19 }), /* @__PURE__ */ React6.createElement("b", null, name(e.by))), stamp && /* @__PURE__ */ React6.createElement("small", { className: "go-modelstamp cut", title: stamp }, stamp), /* @__PURE__ */ React6.createElement("small", null, r.members.find((m2) => m2.id === e.by)?.device || r.device || "\u672C\u673A", " \xB7 ", ago(e.time, now))), /* @__PURE__ */ React6.createElement("div", { className: "go-bubble" + (e.kind === "error" ? " error" : "") }, e.quote && /* @__PURE__ */ React6.createElement("div", { className: "go-quote cut" }, e.quote), to.map((id) => /* @__PURE__ */ React6.createElement("span", { key: id, className: "mention" }, "@ ", /* @__PURE__ */ React6.createElement(A2, { id, size: 16 }), " ", name(id))), /* @__PURE__ */ React6.createElement(Markdown, { text: long && !expanded ? body.split("\n")[0].slice(0, 148) : body }), long && /* @__PURE__ */ React6.createElement("button", { className: "go-original", "aria-expanded": expanded, onClick: () => expand(!expanded) }, expanded ? "\u6536\u8D77" : "\u770B\u539F\u6587 \xB7 " + body.length + " \u5B57", /* @__PURE__ */ React6.createElement(I2, { k: expanded ? "up" : "down", size: 12 })), body.includes("(cut here:") && /* @__PURE__ */ React6.createElement("small", { className: "line" }, "\u539F\u8BB0\u5F55\u5DF2\u622A\u65AD\uFF0C\u7F3A\u5931\u90E8\u5206\u65E0\u6CD5\u4ECE\u7FA4\u8BB0\u5F55\u6062\u590D\u3002"), e.attachments?.map((f2) => /* @__PURE__ */ React6.createElement("button", { key: f2.id, className: "chip", disabled: f2.away, onClick: () => send("file", { file: f2.id }) }, "\u67E5\u770B ", f2.name)), !!replies.length && /* @__PURE__ */ React6.createElement("button", { className: "go-original", onClick: () => showDialog({ kind: "review", question: e, replies }) }, "\u6C47\u603B\u56DE\u590D \xB7 ", replies.length, " \u6761 ", /* @__PURE__ */ React6.createElement(I2, { k: "right", size: 13 }))));
}
function Room({ r, catalog, enter, act, waiting, newGroup, now, showDialog, drafts }) {
  const draft = drafts.current[r.id];
  const [to, target] = useState5(draft?.to || ""), [op, mode] = useState5(draft?.op || "say"), [msg, type] = useState5(draft?.msg || ""), [openTask, setTask] = useState5(null), [collapsed, collapse] = useState5(false), [popup, pop] = useState5(false), [expanded, expand] = useState5(false);
  const [files, set] = useState5(draft?.files || []), [reading, loading] = useState5(false);
  const [nextRound, setRound] = useState5(draft?.nextRound || false);
  useEffect3(() => {
    drafts.current[r.id] = { msg, to, op, files, nextRound };
  }, [msg, to, op, files, nextRound]);
  const startRound = nextRound && !to && op === "say" && r.each && r.completed;
  const log = useRef4(), follow = useRef4(true), input = useRef4();
  const [spot, highlight] = useState5(null);
  const events = visibleEvents(r).filter((e) => !e.direct);
  const jobs = useLive(r, now);
  const latest = latestReview(r);
  const running = r.reviews.some((x2) => x2.state === "doing");
  const live = jobs.length > 0 && !r.paused;
  const doing = r.members.filter((m2) => m2.busy);
  const question = r.events.findLast((e) => e.kind === "say" && e.by === "you");
  const replies = question && !question.to?.length && !question.start && r.members.length > 1 ? repliesAfter(r.events, question) : [];
  const awaiting = !r.completed && r.tasks.length > 0 && r.tasks.every((t) => ["done", "failed"].includes(t.state));
  function pick(id, scroll = false) {
    if (id && !r.tasks.some((t) => t.id === id)) {
      const earlier = r.past.find((t) => t.id === id);
      if (earlier?.rev) jump(earlier.rev);
      return;
    }
    setTask(id);
    if (id) collapse(false);
    if (scroll && id) requestAnimationFrame(() => document.querySelector('.gohive [data-task="' + CSS.escape(id) + '"]')?.scrollIntoView({ block: "nearest" }));
  }
  function jump(id) {
    const e = r.events.find((x2) => x2.id === id);
    if (!e) return;
    if (!events.some((x2) => x2.id === id)) {
      if (e.task && r.tasks.some((t) => t.id === e.task)) pick(e.task, true);
      else if (e.task && r.past.some((t) => t.id === e.task && t.rev !== id)) jump(r.past.find((t) => t.id === e.task).rev);
      return;
    }
    follow.current = false;
    highlight({ id });
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const el = log.current?.querySelector('[data-event="' + CSS.escape(id) + '"]');
      el?.scrollIntoView({ block: "center" });
      el?.animate([{ backgroundColor: "var(--active)" }, { backgroundColor: "transparent" }], { duration: 1700 });
    }));
  }
  const actions = useRef4();
  useLayoutEffect2(() => {
    actions.current = { jump, pick };
  });
  function details(who, task, job, group = false) {
    const member = who || activeMember(r);
    if (!task && !job && !group) {
      job = r.reviews.findLast((x2) => x2.who === member && x2.round === r.round)?.id;
      if (!job) task = r.tasks.find((t) => t.who === member)?.id;
    }
    if (task || job) pick(task || null);
    function focusReview(id) {
      collapse(false);
      setTask(null);
      requestAnimationFrame(() => {
        const row = document.querySelector('.gohive [data-review="' + CSS.escape(id) + '"]');
        row?.scrollIntoView({ block: "nearest" });
        row?.focus();
      });
    }
    showDialog({ kind: "activity", member, task, job, group, pick: (...args) => actions.current.pick(...args), jump: (id) => actions.current.jump(id), focusReview, target: setTarget, second: (id) => showDialog({ kind: "second", member: id, fill: (draft2) => {
      setTarget(id);
      update([msg, draft2].filter(Boolean).join("\n\n"));
    } }) });
  }
  const send = (op2, body = {}) => act(op2, { room: r.id, ...body });
  useLayoutEffect2(() => {
    if (follow.current && log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [events.at(-1)?.id, doing.length]);
  function setTarget(id = "", kind = "say") {
    setRound(false);
    mode(kind);
    target(id);
    pop(false);
    input.current?.focus();
  }
  const go = () => enter(null);
  const update = type;
  async function submit() {
    if (!msg.trim() && !(op === "say" && files.length) || waiting || reading) return;
    if (await send(startRound ? "round" : op, { text: msg, to, round: r.round, files: op === "say" ? files : void 0 })) {
      if (op === "say") set([]);
      update("");
      setRound(false);
      mode("say");
      target("");
      follow.current = true;
      if (log.current) log.current.scrollTop = log.current.scrollHeight;
    }
  }
  return /* @__PURE__ */ React6.createElement("div", { className: "go-room" }, /* @__PURE__ */ React6.createElement("div", { className: "go-chat" }, /* @__PURE__ */ React6.createElement("header", { className: "row" }, /* @__PURE__ */ React6.createElement(Btn, { className: "round lift", k: "back", size: 22, title: "\u8FD4\u56DE\u8702\u5DE2", onClick: go }), /* @__PURE__ */ React6.createElement("button", { className: "go-name lift", onClick: () => details(null, null, null, true) }, /* @__PURE__ */ React6.createElement("b", { className: "cut" }, r.title), /* @__PURE__ */ React6.createElement("small", { className: "cut" }, r.members.length, " \u4E2A Agent \u548C\u4F60 \xB7 ", r.device || (r.members.some((m2) => m2.host) ? "\u8DE8\u8BBE\u5907" : "\u672C\u673A"))), /* @__PURE__ */ React6.createElement("span", { className: "grow" }), /* @__PURE__ */ React6.createElement("button", { className: "chip go-process", onClick: () => running ? details() : details(openTask ? r.tasks.find((t) => t.id === openTask)?.who : null, openTask) }, "\u5904\u7406\u8BE6\u60C5", running && /* @__PURE__ */ React6.createElement("i", { className: "go-jobmark" }))), /* @__PURE__ */ React6.createElement("div", { className: "go-log scroll grow", ref: log, onScroll: (e) => {
    const x2 = e.currentTarget;
    follow.current = x2.scrollHeight - x2.clientHeight - x2.scrollTop < 65;
  } }, r.empty && /* @__PURE__ */ React6.createElement("div", { className: "go-blank" }, /* @__PURE__ */ React6.createElement(I2, { k: "chat", size: 26 }), /* @__PURE__ */ React6.createElement("b", null, "\u7B49\u5F85\u9996\u6761\u4EFB\u52A1"), /* @__PURE__ */ React6.createElement("small", null, "\u9879\u76EE\u5DF2\u521B\u5EFA\u3002\u53D1\u9001\u6D88\u606F\u540E\uFF0C\u6210\u5458\u624D\u4F1A\u5F00\u59CB", r.each ? "\u72EC\u7ACB\u4F5C\u7B54" : "\u534F\u4F5C", "\u3002")), events.map((e) => /* @__PURE__ */ React6.createElement("div", { key: e.id, "data-event": e.id }, /* @__PURE__ */ React6.createElement(Speech, { force: spot?.id === e.id ? spot : null, ...{ e, r, now, pick, send, catalog, showDialog, details } })))), /* @__PURE__ */ React6.createElement("div", { className: "go-dock" }, /* @__PURE__ */ React6.createElement(Pending, { ...{ r, send, busy: waiting } }), live && /* @__PURE__ */ React6.createElement("div", { className: "row" }, /* @__PURE__ */ React6.createElement(LiveBar, { ...{ jobs, expanded, expand, details, now } }), /* @__PURE__ */ React6.createElement(Btn, { k: "stop", className: "round lift", title: "\u5168\u90E8\u6682\u505C", disabled: !!waiting, onClick: () => send("stop") })), op === "say" && /* @__PURE__ */ React6.createElement("div", { className: "row wrap go-tools" }, r.each && !r.empty && !to && /* @__PURE__ */ React6.createElement("div", { className: "row go-switch" }, /* @__PURE__ */ React6.createElement("button", { "aria-pressed": !startRound, onClick: () => setRound(false) }, "\u7FA4\u804A"), /* @__PURE__ */ React6.createElement("button", { "aria-pressed": startRound, disabled: !r.completed || live, title: r.completed ? "\u5168\u5458\u91CD\u65B0\u72EC\u7ACB\u4F5C\u7B54\u5E76\u6C47\u603B" : "\u7B49\u5F85\u672C\u8F6E\u6C47\u603B\u5B8C\u6210", onClick: () => setRound(true) }, "\u65B0\u4E00\u8F6E")), /* @__PURE__ */ React6.createElement(Files, { ...{ files, set, loading }, disabled: !!waiting || reading })), /* @__PURE__ */ React6.createElement("div", { className: "go-compose row lift" }, /* @__PURE__ */ React6.createElement(Recipient, { ...{ r, to, popup, pop }, onChoose: (id) => setTarget(id, op), icon: (id) => /* @__PURE__ */ React6.createElement(A2, { id }) }), op === "add" && /* @__PURE__ */ React6.createElement("button", { className: "chip on", onClick: () => mode("say") }, "\u52A0\u4EFB\u52A1 \xD7"), /* @__PURE__ */ React6.createElement("textarea", { disabled: !!waiting, ref: input, rows: 1, value: msg, onChange: (e) => update(e.target.value), onKeyDown: (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && !e.nativeEvent.isComposing) submit();
  }, placeholder: startRound ? "\u8F93\u5165\u65B0\u95EE\u9898\uFF0C\u5168\u5458\u72EC\u7ACB\u4F5C\u7B54\u540E\u6C47\u603B\u2026" : op === "add" ? "\u4EFB\u52A1\u6807\u9898\uFF0C\u6700\u591A 180 \u5B57" : r.paused ? "\u53D1\u9001\u540E\u7EE7\u7EED\u534F\u4F5C\u2026" : to ? "\u5BF9 " + name(to) + " \u8BF4\u2026" : r.empty ? "\u8F93\u5165\u9996\u6761\u4EFB\u52A1\uFF0C\u53D1\u9001\u540E\u5F00\u59CB\u2026" : r.each ? "\u7FA4\u804A\u8865\u5145\uFF0C\u4E0D\u81EA\u52A8\u6C47\u603B\u2026" : "\u5BF9\u5927\u5BB6\u8BF4\u2026" }), /* @__PURE__ */ React6.createElement(Btn, { className: "round", k: "send", size: 21, title: op === "add" ? "\u786E\u8BA4\u6DFB\u52A0\u4EFB\u52A1" : "\u53D1\u9001\u6D88\u606F", disabled: !!waiting || reading || !msg.trim() && !(op === "say" && files.length), onClick: () => submit() })))), /* @__PURE__ */ React6.createElement("div", { className: "go-boardcol scroll" }, r.members.length > 1 && /* @__PURE__ */ React6.createElement("button", { className: "go-review row full glass", onClick: () => showDialog({ kind: "review" }) }, /* @__PURE__ */ React6.createElement("span", { className: "grow cut" }, r.each ? "\u72EC\u7ACB\u4F5C\u7B54" : "\u5206\u5DE5\u505A", " \xB7 ", r.review.leader ? name(r.review.leader) + " \u6C47\u603B" : "\u81EA\u52A8\u9009\u6C47\u603B\u4EBA"), /* @__PURE__ */ React6.createElement("span", { className: "blue" }, "\u6C47\u603B\u8BBE\u7F6E"), /* @__PURE__ */ React6.createElement(I2, { k: "right", size: 13 })), !!replies.length && !running && /* @__PURE__ */ React6.createElement("button", { className: "chip on go-recent-recap", onClick: () => showDialog({ kind: "review", question, replies }) }, latest?.extra && latest.source.question === question.id ? "\u91CD\u65B0\u6C47\u603B" : "\u6C47\u603B\u6700\u8FD1\u7684", " ", replies.length, " \u6761\u56DE\u590D"), awaiting && !r.paused && !running && /* @__PURE__ */ React6.createElement("button", { className: "chip on", disabled: !!waiting || !!doing.length, onClick: () => send("retryReview", { round: r.round, confirm: true }) }, doing.length ? "\u7B49\u5F85\u6C47\u603B" : "\u91CD\u65B0\u53D1\u8D77\u6C47\u603B"), /* @__PURE__ */ React6.createElement("button", { className: "go-members lift go-roster scroll", "aria-label": "\u7FA4\u6210\u5458", onClick: () => showDialog({ kind: "room", r }) }, r.members.map((m2) => {
    const a = catalog.find((a2) => a2.id === m2.agent);
    const text = m2.host ? "\u5BF9\u65B9\u8BBE\u5907" : (m2.live ? "" : m2.previous ? "\u4E0A\u6B21 \xB7 " : "\u9884\u8BBE \xB7 ") + modelText(a, m2.selection || a?.defaults);
    return /* @__PURE__ */ React6.createElement("span", { className: "row", key: m2.id, title: name(m2.agent) + " \xB7 " + text }, /* @__PURE__ */ React6.createElement(A2, { id: m2.agent, size: 19 }), /* @__PURE__ */ React6.createElement("span", { className: "cut" }, name(m2.agent)), /* @__PURE__ */ React6.createElement("small", { className: "cut grow" }, text), /* @__PURE__ */ React6.createElement(I2, { k: "right", size: 13 }));
  })), /* @__PURE__ */ React6.createElement(TaskBoard, { ...{ r, send, details, now, busy: waiting, openTask, setTask, setTarget, collapsed, toggle: () => collapse(!collapsed), onAdd: () => setTarget("", "add") } })));
}
function Dialog({ title, close, children, waiting }) {
  const box = useRef4();
  useLayoutEffect2(() => {
    const previous = document.activeElement;
    const node = box.current;
    node.showModal();
    const focus = node.querySelector('input[aria-label="\u9879\u76EE\u540D\u79F0"],textarea,input[type=search]');
    if (focus) focus.focus({ preventScroll: true });
    node.scrollTop = 0;
    return () => {
      node.close();
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, []);
  return /* @__PURE__ */ React6.createElement("dialog", { className: "go-dialog", "aria-label": title, ref: box, onCancel: (e) => {
    e.preventDefault();
    if (!waiting) close();
  }, onClick: (e) => {
    if (!waiting && e.target === box.current) {
      const b2 = box.current.getBoundingClientRect();
      if (e.clientX < b2.left || e.clientX > b2.right || e.clientY < b2.top || e.clientY > b2.bottom) close();
    }
  } }, /* @__PURE__ */ React6.createElement("div", { className: "go-dialogtop row" }, /* @__PURE__ */ React6.createElement("h2", { className: "grow cut" }, title), /* @__PURE__ */ React6.createElement(Btn, { k: "cross", title: "\u5173\u95ED\u5F39\u7A97", onClick: close, disabled: !!waiting })), children);
}
function Diagram({ each }) {
  const hex = (x2, y2, s, lit) => /* @__PURE__ */ React6.createElement("path", { key: x2 + "-" + y2, transform: "translate(" + x2 + " " + y2 + ") scale(" + s + ")", d: "M0-12 10.4-6V6L0 12-10.4 6V-6Z", fill: lit ? "var(--gold)" : "var(--soft)", fillOpacity: lit ? 0.5 : 1, stroke: "var(--sub)", strokeWidth: "1.3" });
  return /* @__PURE__ */ React6.createElement("svg", { width: "102", height: "54", viewBox: "0 0 102 54", "aria-hidden": "true" }, /* @__PURE__ */ React6.createElement("g", { stroke: each ? "var(--sub)" : "var(--gold)", strokeWidth: each ? 1 : 1.9 }, /* @__PURE__ */ React6.createElement("path", { d: each ? "M27 17 62 24M38 27H62M27 37 62 30" : "M29 24 59 16M29 27H71M29 30 59 38" })), each ? /* @__PURE__ */ React6.createElement(React6.Fragment, null, hex(11, 12, 0.75, true), hex(26, 27, 0.75, true), hex(11, 42, 0.75, true), hex(80, 27, 1, false)) : /* @__PURE__ */ React6.createElement(React6.Fragment, null, hex(13, 27, 1.08, false), hex(70, 12, 0.75, true), hex(84, 27, 0.75, true), hex(70, 42, 0.75, true)));
}
var auth = (a) => a?.remote ? "\u5DF2\u8FDE\u63A5" : !a?.installed ? "\u672A\u5B89\u88C5" : a.auth === "unavailable" ? "\u8FDE\u63A5\u5931\u8D25" : !a.ready ? "\u9700\u8981\u767B\u5F55" : a.auth === "ok" ? "\u5DF2\u7528\u8D26\u53F7\u767B\u5F55" : "\u5DF2\u68C0\u6D4B\u5230";
function NewRoom({ init, data, act, waiting, error }) {
  const [project, rename] = useState5(""), [selections, pick] = useState5({});
  const [each, how] = useState5(!!init.each), [goal, edit] = useState5(""), [confirm, review] = useState5(false);
  const all = data.catalog, ready = all.filter((a) => a.ready).map((a) => a.id);
  const [folder, path] = useState5(""), [files, set] = useState5([]), [reading, loading] = useState5(false), [modes, permit] = useState5({});
  const local = all.filter((a) => a.ready && !a.remote).map((a) => a.id);
  const leadId = ready.find((id) => id === init.lead) || local.find((x2) => aid(x2) === aid(init.lead)) || local[0];
  const [ids, setIds] = useState5(() => initialMembers(local, leadId, init.solo));
  const [reviewer, configure] = useState5({ leader: "", focus: "" });
  const [first, lead] = useState5([leadId].filter(Boolean));
  const tool = (id) => all.find((a) => a.id === id);
  const title = (id) => name(id) + (tool(id)?.on ? " \xB7 " + tool(id).on : "");
  const access = (id) => modes[id] || tool(id)?.defaults?.mode || tool(id)?.modes?.[0];
  const ordered = [...first, ...ids.filter((x2) => !first.includes(x2))];
  function toggle(id) {
    const next = ids.includes(id) ? ids.filter((x2) => x2 !== id) : [...ids, id];
    setIds(next);
    if (!next.includes(reviewer.leader)) configure({ ...reviewer, leader: "" });
    const kept = first.filter((x2) => next.includes(x2));
    lead(kept.length ? kept : next.slice(0, 1));
  }
  const empty = !goal.trim();
  const choice = (id) => selections[id] || tool(id)?.defaults || {};
  const eligible = (!empty || !!project.trim() && !files.length) && ids.length >= (init.solo ? 1 : 2) && ids.length <= 8 && ids.some((id) => local.includes(id)) && ids.every((id) => ready.includes(id)) && !waiting && !reading;
  const top = useRef4();
  useLayoutEffect2(() => {
    top.current.closest("dialog").scrollTop = 0;
  }, [confirm]);
  return /* @__PURE__ */ React6.createElement("div", { className: "go-form", ref: top }, confirm ? /* @__PURE__ */ React6.createElement(React6.Fragment, null, /* @__PURE__ */ React6.createElement("h3", null, empty ? "\u786E\u8BA4\u521B\u5EFA\u7A7A\u9879\u76EE" : "\u786E\u8BA4\u8FD0\u884C\u4EFB\u52A1"), project.trim() && /* @__PURE__ */ React6.createElement("b", { className: "pre" }, project.trim()), !init.solo && /* @__PURE__ */ React6.createElement("small", null, "\u6C47\u603B\u4EBA \xB7 ", reviewer.leader ? title(reviewer.leader) : "\u81EA\u52A8\u9009\u62E9\u9996\u4F4D\u5728\u7EBF\u6210\u5458", reviewer.focus && " \xB7 " + reviewer.focus), empty ? /* @__PURE__ */ React6.createElement("p", null, "\u53EA\u4FDD\u5B58\u9879\u76EE\u548C\u6210\u5458\u8BBE\u7F6E\u3002\u4E0D\u4F1A\u53D1\u9001\u6D88\u606F\u6216\u6D3E\u53D1\u4EFB\u52A1\u3002") : /* @__PURE__ */ React6.createElement("div", { className: "glass pre go-confirm" }, goal), /* @__PURE__ */ React6.createElement("div", { className: "row wrap" }, ordered.map((id) => /* @__PURE__ */ React6.createElement("span", { className: "chip", key: id }, /* @__PURE__ */ React6.createElement(A2, { id }), title(id), " ", tool(id)?.remote ? "" : modelText(tool(id), choice(id)), " \xB7 ", tool(id)?.remote ? "\u5BF9\u65B9\u8BBE\u5907\u6743\u9650" : modeTitle(access(id)))), init.solo ? "\u5355\u72EC\u5BF9\u8BDD" : each ? "\u5404\u60F3\u5404\u7684" : "\u5206\u5DE5\u505A"), !empty && /* @__PURE__ */ React6.createElement("p", null, "\u4EFB\u52A1\u4F1A\u53D1\u7ED9\u6240\u9009\u5DE5\u5177\uFF0C\u53EF\u80FD\u591A\u8F6E\u8C03\u7528\u6A21\u578B\u5E76\u6D88\u8017\u5404\u81EA\u7684\u989D\u5EA6\u3002\u6210\u5458\u6309\u5404\u81EA\u6743\u9650\u4F7F\u7528\u672C\u673A\u5DE5\u5177\u3002\u5DE5\u4F5C\u76EE\u5F55\u4E0D\u9650\u5236\u5B83\u4EEC\u8BBF\u95EE\u5176\u4ED6\u6587\u4EF6\u3002"), ids.some((id) => tool(id)?.remote) && /* @__PURE__ */ React6.createElement("p", null, "\u4EFB\u52A1\u4F1A\u53D1\u5F80\u9009\u4E2D\u7684\u53D7\u4FE1\u8BBE\u5907\u3002\u5404\u8BBE\u5907\u4F7F\u7528\u5404\u81EA\u6587\u4EF6\uFF0C\u9644\u4EF6\u4EC5\u4FDD\u5B58\u5728\u672C\u673A\u3002"), files.length > 0 && /* @__PURE__ */ React6.createElement("div", { className: "go-inset" }, "\u5C06\u590D\u5236\u5230\u5DE5\u4F5C\u76EE\u5F55\u5E76\u4F9B\u6210\u5458\u8BFB\u53D6 \xB7 ", files.map((f2) => f2.name).join("\u3001")), /* @__PURE__ */ React6.createElement("div", { className: "go-inset" }, folder.trim() || data.work + " / \u4EFB\u52A1-\u2026"), /* @__PURE__ */ React6.createElement("div", { className: "row" }, /* @__PURE__ */ React6.createElement("button", { className: "chip", onClick: () => review(false), disabled: !!waiting }, "\u8FD4\u56DE\u4FEE\u6539"), /* @__PURE__ */ React6.createElement("span", { className: "grow" }), /* @__PURE__ */ React6.createElement("button", { className: "go-action", disabled: !eligible, onClick: () => act("create", { ...reviewer, each, agents: ordered, first, title: project.trim(), empty, selections, goal, confirm: true, files, modes, solo: !!init.solo, folder: folder.trim(), folderConfirm: !!folder.trim() }) }, waiting ? "\u5904\u7406\u4E2D\u2026" : empty ? "\u53EA\u521B\u5EFA\u9879\u76EE" : "\u786E\u8BA4\u5E76\u5F00\u59CB"))) : /* @__PURE__ */ React6.createElement(React6.Fragment, null, /* @__PURE__ */ React6.createElement("h3", null, "\u9879\u76EE\u540D\u79F0 ", /* @__PURE__ */ React6.createElement("small", null, "\u53EA\u586B\u540D\u79F0\u5373\u53EF\u521B\u5EFA\u7A7A\u9879\u76EE")), /* @__PURE__ */ React6.createElement("input", { className: "go-path", "aria-label": "\u9879\u76EE\u540D\u79F0", value: project, onChange: (e) => rename(e.target.value), maxLength: 120, placeholder: "\u4F8B\u5982\uFF0C\u5B63\u5EA6\u590D\u76D8" }), /* @__PURE__ */ React6.createElement("h3", null, "\u9996\u6761\u4EFB\u52A1 ", /* @__PURE__ */ React6.createElement("small", null, "\u53EF\u9009\uFF0C\u786E\u8BA4\u5F00\u59CB\u540E\u624D\u4F1A\u53D1\u9001")), /* @__PURE__ */ React6.createElement("textarea", { rows: 2, placeholder: "\u7559\u7A7A\uFF0C\u7A0D\u540E\u5728\u9879\u76EE\u91CC\u53D1\u9001\u9700\u6C42", "aria-label": "\u9996\u6761\u4EFB\u52A1", value: goal, onChange: (e) => edit(e.target.value), maxLength: 1e4 }), /* @__PURE__ */ React6.createElement(Files, { ...{ files, set, loading }, disabled: !!waiting || reading }), !init.solo && /* @__PURE__ */ React6.createElement(React6.Fragment, null, /* @__PURE__ */ React6.createElement("h3", null, "\u600E\u4E48\u505A"), /* @__PURE__ */ React6.createElement("div", { className: "go-modes" }, [false, true].map((x2) => /* @__PURE__ */ React6.createElement("button", { key: "" + x2, "aria-pressed": x2 === each, onClick: () => how(x2) }, /* @__PURE__ */ React6.createElement(Diagram, { each: x2 }), /* @__PURE__ */ React6.createElement("b", null, x2 ? "\u5404\u60F3\u5404\u7684" : "\u5206\u5DE5\u505A"), /* @__PURE__ */ React6.createElement("span", null, x2 ? "\u90FD\u7B54\u4E00\u904D\uFF0C\u518D\u5408\u6210\u7ED3\u8BBA" : "\u62C6\u6210\u51E0\u4EF6\uFF0C\u5404\u505A\u4E00\u4EFD")))), /* @__PURE__ */ React6.createElement("h3", null, "\u53EB\u4E0A\u8C01 ", /* @__PURE__ */ React6.createElement("small", null, "2 \u81F3 8 \u4F4D\uFF0C\u81F3\u5C11\u4E00\u4F4D\u6765\u81EA\u672C\u673A")), /* @__PURE__ */ React6.createElement("div", { className: "row wrap" }, all.map((a) => /* @__PURE__ */ React6.createElement("button", { className: "chip", "aria-pressed": ids.includes(a.id), key: a.id, disabled: !a.ready, onClick: () => toggle(a.id) }, /* @__PURE__ */ React6.createElement(A2, { id: a.id, size: 22 }), title(a.id), !a.ready ? " \xB7 " + auth(a) : "")))), ids.length > 0 && /* @__PURE__ */ React6.createElement(React6.Fragment, null, /* @__PURE__ */ React6.createElement("h3", null, "\u6210\u5458\u8BBE\u7F6E ", /* @__PURE__ */ React6.createElement("small", null, "\u4EC5\u7528\u4E8E\u672C\u9879\u76EE")), /* @__PURE__ */ React6.createElement("div", { className: "go-choices" }, ids.map((id) => /* @__PURE__ */ React6.createElement("div", { className: "go-choicecard glass", key: id }, /* @__PURE__ */ React6.createElement("div", { className: "row" }, /* @__PURE__ */ React6.createElement(A2, { id, size: 22 }), /* @__PURE__ */ React6.createElement("span", { className: "grow cut" }, title(id)), tool(id)?.remote ? /* @__PURE__ */ React6.createElement("small", null, "\u5BF9\u65B9\u8BBE\u5907\u6743\u9650") : /* @__PURE__ */ React6.createElement(Mode, { id, modes: tool(id)?.modes, value: access(id), change: (v2) => permit({ ...modes, [id]: v2 }) })), tool(id) && !tool(id).remote && /* @__PURE__ */ React6.createElement(ModelPicker, { agent: tool(id), value: choice(id), change: (v2) => pick({ ...selections, [id]: v2 }), disabled: !!waiting }))))), !init.solo && !each && ids.length > 0 && /* @__PURE__ */ React6.createElement(React6.Fragment, null, /* @__PURE__ */ React6.createElement("h3", null, "\u7531\u8C01\u5F00\u5934"), /* @__PURE__ */ React6.createElement("div", { className: "row wrap" }, ids.map((id) => /* @__PURE__ */ React6.createElement("button", { className: "chip", key: id, "aria-pressed": first.includes(id), onClick: () => lead(first.includes(id) ? first.length > 1 ? first.filter((x2) => x2 !== id) : [id] : [id, ...first]) }, /* @__PURE__ */ React6.createElement(A2, { id }), title(id))))), !init.solo && ids.length > 1 && /* @__PURE__ */ React6.createElement(ReviewFields, { members: ordered.map((id) => ({ id, label: title(id) })), value: reviewer, set: configure }), /* @__PURE__ */ React6.createElement("h3", null, "\u5728\u54EA\u4E2A\u6587\u4EF6\u5939"), /* @__PURE__ */ React6.createElement("input", { className: "go-path", value: folder, onChange: (e) => path(e.target.value), "aria-label": "\u5DE5\u4F5C\u76EE\u5F55", placeholder: "\u7559\u7A7A\u5728 ~/DSH-\u8702\u5DE2 \u4E0B\u65B0\u5EFA\uFF0C\u6216\u586B\u7EDD\u5BF9\u8DEF\u5F84" }), /* @__PURE__ */ React6.createElement("div", { className: "row go-bottom" }, /* @__PURE__ */ React6.createElement("small", null, ids.length > 8 ? "\u6700\u591A\u9009\u62E9 8 \u4F4D\u6210\u5458" : !ids.some((id) => local.includes(id)) ? "\u8BF7\u81F3\u5C11\u9009\u62E9\u4E00\u4F4D\u672C\u673A\u6210\u5458" : empty ? files.length ? "\u9644\u4EF6\u9700\u8981\u9996\u6761\u4EFB\u52A1" : "\u4E0D\u542F\u52A8\u4EFB\u52A1" : "\u4E0B\u4E00\u6B65\u6838\u5BF9\u4EFB\u52A1\u4E0E\u6210\u5458"), /* @__PURE__ */ React6.createElement("span", { className: "grow" }), /* @__PURE__ */ React6.createElement("button", { className: "go-action", onClick: () => review(true), disabled: !eligible }, "\u4E0B\u4E00\u6B65"))), error && /* @__PURE__ */ React6.createElement("p", { role: "alert", className: "error" }, error));
}
function Search({ rooms, enter, now }) {
  const [q2, set] = useState5("");
  const word = q2.trim().toLowerCase();
  return /* @__PURE__ */ React6.createElement(React6.Fragment, null, /* @__PURE__ */ React6.createElement("input", { type: "search", value: q2, onChange: (e) => set(e.target.value), placeholder: "\u641C\u7D22\u7FA4\u540D\u3001\u6D88\u606F\u6216\u4EFB\u52A1", "aria-label": "\u641C\u7D22\u5BF9\u8BDD" }), /* @__PURE__ */ React6.createElement("div", { className: "go-results" }, rooms.filter((r) => !word || [r.title, ...r.tasks.map((t) => t.title), ...r.events.map((e) => e.message)].join(" ").toLowerCase().includes(word)).map((r) => /* @__PURE__ */ React6.createElement("button", { className: "row full", key: r.id, onClick: () => enter(r.id) }, /* @__PURE__ */ React6.createElement(I2, { k: "chat" }), /* @__PURE__ */ React6.createElement("b", { className: "grow cut" }, r.title), /* @__PURE__ */ React6.createElement("small", null, ago(r.updated, now))))), /* @__PURE__ */ React6.createElement("small", { className: "go-none" }, "\u6CA1\u6709\u5339\u914D\u7684\u5BF9\u8BDD"));
}
function Extras({ page, net, catalog, act, waiting, showDialog, rooms, enter, now, newGroup }) {
  if (page === "chat") return /* @__PURE__ */ React6.createElement("div", { className: "go-extra scroll" }, /* @__PURE__ */ React6.createElement("h1", null, "\u5BF9\u8BDD"), /* @__PURE__ */ React6.createElement("div", { className: "glass" }, /* @__PURE__ */ React6.createElement(Search, { ...{ rooms, enter, now } })), /* @__PURE__ */ React6.createElement("button", { className: "go-add", onClick: () => newGroup() }, /* @__PURE__ */ React6.createElement(I2, { k: "plus" }), "\u62C9\u4E00\u4E2A\u7FA4"));
  if (page === "device") return /* @__PURE__ */ React6.createElement(Network, { ...{ net, act, waiting } });
  return /* @__PURE__ */ React6.createElement("div", { className: "go-extra scroll" }, /* @__PURE__ */ React6.createElement("h1", null, "Agent"), /* @__PURE__ */ React6.createElement("div", { className: "row" }, /* @__PURE__ */ React6.createElement("span", { className: "grow" }, "\u5F53\u524D\u8702\u5DE2 \xB7 ", catalog.filter((a) => a.ready).length, " \u4E2A\u53EF\u7528"), /* @__PURE__ */ React6.createElement("button", { className: "chip", disabled: !!waiting, onClick: () => act("refresh") }, /* @__PURE__ */ React6.createElement(I2, { k: "refresh", size: 14 }), waiting ? "\u68C0\u6D4B\u4E2D\u2026" : "\u91CD\u65B0\u68C0\u6D4B")), /* @__PURE__ */ React6.createElement("div", { className: "glass" }, catalog.map((a) => /* @__PURE__ */ React6.createElement("button", { className: "row go-info full", key: a.id, onClick: () => showDialog({ kind: "agent", agent: a.id }) }, /* @__PURE__ */ React6.createElement(A2, { id: a.id, size: 30 }), /* @__PURE__ */ React6.createElement("div", { className: "grow" }, a.id === "claude" ? "Claude Code" : name(a.id), /* @__PURE__ */ React6.createElement("small", { className: "line" }, a.on || a.version, " \xB7 ", auth(a))), a.ready && /* @__PURE__ */ React6.createElement("span", { className: "go-modelstamp cut", title: modelText(a) }, a.checking ? "\u68C0\u6D4B\u4E2D\u2026" : a.modelError || modelText(a)), /* @__PURE__ */ React6.createElement("i", { className: "dot " + (a.ready ? "good" : "") }), /* @__PURE__ */ React6.createElement(I2, { k: "right" })))), /* @__PURE__ */ React6.createElement("small", { className: "line" }, "Agent \u5728\u5404\u81EA\u6240\u5728\u8BBE\u5907\u4E0A\u8FD0\u884C\uFF0C\u4F7F\u7528\u5404\u81EA\u7684\u8D26\u53F7\u548C\u989D\u5EA6\u3002\u6807\u4E3A\u300C\u5DF2\u68C0\u6D4B\u5230\u300D\u7684\u5DE5\u5177\u4F1A\u5728\u8FD0\u884C\u65F6\u9A8C\u8BC1\u8D26\u53F7\u3002\u9996\u6B21\u4F7F\u7528\u8BF7\u70B9\u300C\u91CD\u65B0\u68C0\u6D4B\u300D\u8BFB\u53D6\u6A21\u578B\u5217\u8868\u3002"));
}
function Sidebar({ page, net, navigate, rooms, selected, enter, showDialog, newGroup, read: read2, catalog }) {
  const [filter, set] = useState5(0);
  const shown = rooms.filter((r) => [true, busy(r), pending(r), (read2[r.id] || 0) < r.updated][filter]);
  const labels = { chat: "\u5BF9\u8BDD", hive: "\u8702\u5DE2", device: "\u8BBE\u5907", agent: "Agent" };
  const count = 1 + (net?.devices || []).filter((d) => d.online).length;
  const rows = catalog.filter((x2) => x2.installed).map((x2) => x2.id);
  return /* @__PURE__ */ React6.createElement("aside", { className: "go-side" }, /* @__PURE__ */ React6.createElement("nav", null, Object.entries(labels).map(([k2, v2]) => /* @__PURE__ */ React6.createElement("button", { className: "row full " + (page === k2 ? "selected" : ""), key: k2, onClick: () => navigate(k2) }, /* @__PURE__ */ React6.createElement(I2, { k: k2, size: 18 }), /* @__PURE__ */ React6.createElement("span", { className: "grow" }, v2), /* @__PURE__ */ React6.createElement("small", null, k2 === "hive" ? rooms.filter(pending).length || "" : k2 === "device" ? count : "")))), /* @__PURE__ */ React6.createElement("div", { className: "go-tools row wrap" }, rows.map((id, i) => /* @__PURE__ */ React6.createElement("button", { key: id, className: "chip " + (i === 0 ? "ink" : ""), onClick: () => showDialog({ kind: "agent", agent: id }) }, /* @__PURE__ */ React6.createElement(A2, { id, size: 15, plain: true }), id === "claude" ? "Claude Code" : name(id), catalog.find((a) => a.id === id)?.on ? " \xB7 " + catalog.find((a) => a.id === id).on : ""))), /* @__PURE__ */ React6.createElement("div", { className: "row go-recent" }, /* @__PURE__ */ React6.createElement("b", { className: "grow" }, "\u6700\u8FD1"), /* @__PURE__ */ React6.createElement(Btn, { k: "edit", title: "\u65B0\u5EFA\u7FA4", onClick: () => newGroup() })), /* @__PURE__ */ React6.createElement("div", { className: "row go-filters" }, ["\u5168\u90E8", "\u8FD0\u884C\u4E2D", "\u5F85\u786E\u8BA4", "\u672A\u8BFB"].map((title, i) => /* @__PURE__ */ React6.createElement("button", { key: i, className: "chip " + (filter === i ? "ink" : ""), onClick: () => set(i) }, title))), /* @__PURE__ */ React6.createElement("div", { className: "scroll grow" }, [["\u4ECA\u5929", 0, 1], ["\u6628\u5929", 1, 2], ["\u66F4\u65E9", 2, Infinity]].map(([title, a, b2]) => {
    const rows2 = shown.filter((r) => {
      const age = Math.floor(((/* @__PURE__ */ new Date()).setHours(24, 0, 0, 0) - r.updated) / 864e5);
      return age >= a && age < b2;
    });
    return rows2.length ? /* @__PURE__ */ React6.createElement("div", { key: title }, /* @__PURE__ */ React6.createElement("small", { className: "line" }, title), rows2.map((r) => /* @__PURE__ */ React6.createElement("button", { className: "row full go-recentrow " + (selected === r.id || !selected && page === "hive" && r.id === shown[0].id ? "selected" : ""), key: r.id, onClick: () => enter(r.id) }, /* @__PURE__ */ React6.createElement("span", { className: "grow cut" }, r.title), (read2[r.id] || 0) < r.updated && /* @__PURE__ */ React6.createElement("i", { className: "dot" })))) : null;
  }), !shown.length && /* @__PURE__ */ React6.createElement("small", { className: "line" }, "\u6682\u65E0\u5BF9\u8BDD")), /* @__PURE__ */ React6.createElement("div", { className: "row go-foot" }, /* @__PURE__ */ React6.createElement("i", { className: "dot good" }), /* @__PURE__ */ React6.createElement("div", { className: "grow" }, "\u672C\u673A", /* @__PURE__ */ React6.createElement("small", { className: "line" }, count + " \u53F0\u8BBE\u5907\u5728\u7EBF")), /* @__PURE__ */ React6.createElement(Btn, { k: "settings", title: "\u8702\u5DE2\u8BBE\u7F6E", onClick: () => showDialog({ kind: "settings" }) })));
}
async function request(op, fields) {
  const nonce = globalThis.crypto?.randomUUID?.() || Date.now() + "-" + Math.random().toString(16).slice(2);
  const res = await fetch("/local-hive/v1", { method: "POST", headers: { "Content-Type": "application/json", "X-Local-Hive": "1" }, body: JSON.stringify({ op, nonce, ...fields }), signal: AbortSignal.timeout(48e3) });
  const result = await res.json().catch(() => {
    throw Error("\u672A\u8FDE\u63A5\u5230\u8702\u5DE2\u670D\u52A1\uFF08" + res.status + "\uFF09");
  });
  if (!res.ok || !result.catalog && !result.file && !result.preview) throw Error(result.error || "\u65E0\u6CD5\u8BFB\u53D6\u672C\u673A\u72B6\u6001");
  return result;
}
function Panel({ exit, openSession }) {
  const [data, show] = useState5(), [selected, go] = useState5(null), [waiting, setBusy] = useState5(""), [error, warn] = useState5(""), [init, dialog] = useState5(null);
  const [page, setPage] = useState5("hive"), [fold, foldUp] = useState5(() => window.innerWidth <= 810), [theme, setTheme] = useState5(() => localStorage.getItem("hive.palette") || "auto");
  const [now, setNow] = useState5(Date.now), [read2, mark] = useState5({});
  const writing = useRef4(false), reading = useRef4(false), rev = useRef4(0), drafts = useRef4({});
  const rooms = data?.rooms || [];
  const room = rooms.find((r) => r.id === selected);
  const showDialog = (d) => {
    if (!writing.current) {
      warn("");
      dialog(d);
    }
  };
  const close = () => showDialog(null);
  function enter(id) {
    go(id);
    setPage("hive");
    dialog(null);
    if (window.innerWidth <= 810) foldUp(true);
    if (id) mark((v2) => ({ ...v2, [id]: Date.now() }));
  }
  useEffect3(() => {
    if (room?.updated) mark((v2) => v2[room.id] >= room.updated ? v2 : { ...v2, [room.id]: room.updated });
  }, [room?.id, room?.updated]);
  function navigate(k2) {
    enter(null);
    setPage(k2);
  }
  function newGroup(lead, solo = false) {
    showDialog({ kind: "new", lead, solo });
  }
  async function act(op, fields) {
    const polling = op === "state";
    if (writing.current || polling && reading.current) return;
    if (polling) reading.current = true;
    else {
      writing.current = true;
      setBusy(op);
      warn("");
    }
    const token = ++rev.current;
    try {
      const response = await request(op, fields);
      if (token !== rev.current) return;
      if (op === "file") {
        dialog({ kind: "file", file: response.file });
        return true;
      }
      show(response);
      setNow(Date.now());
      if (response.selected) {
        enter(response.selected);
      }
      if (polling) warn((v2) => v2.startsWith("\u8FDE\u63A5\u4E2D\u65AD") ? "" : v2);
      return true;
    } catch (e) {
      if (token === rev.current) warn((polling ? "\u8FDE\u63A5\u4E2D\u65AD \xB7 " : "") + e.message);
    } finally {
      if (polling) reading.current = false;
      else {
        writing.current = false;
        setBusy("");
      }
    }
  }
  useEffect3(() => {
    act("state");
  }, []);
  const interval = data?.catalog.some((a) => a.checking) ? 900 : rooms.some(busy) || room?.reviews.some((x2) => x2.state === "doing") ? 700 : 3e3;
  useEffect3(() => {
    const id = setInterval(() => {
      if (!document.hidden) act("state");
    }, interval);
    return () => clearInterval(id);
  }, [interval]);
  useEffect3(() => {
    function key(e) {
      if (e.isComposing || init || !data) return;
      if (e.key === "Escape" && document.querySelector(".gohive .go-recipient [aria-expanded=true]")) return;
      if (e.key === "Escape" && room) {
        e.stopPropagation();
        enter(null);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        e.stopPropagation();
        showDialog({ kind: "search" });
      }
    }
    window.addEventListener("keydown", key, true);
    return () => window.removeEventListener("keydown", key, true);
  }, [!!init, !!room, !!data]);
  const catalog = data?.catalog || [];
  const props = { net: data?.network, catalog, rooms, enter, act, showDialog, newGroup, now, waiting, theme };
  const agent = init && (catalog.find((a) => a.id === init.agent) || catalog.find((a) => !a.remote && aid(a.id) === aid(init.agent)));
  const title = init && { new: init.solo ? "\u5355\u72EC\u5BF9\u8BDD" : "\u62C9\u4E00\u4E2A\u7FA4", settings: "\u8702\u5DE2\u8BBE\u7F6E", agent: name(init.agent), search: "\u641C\u7D22\u5BF9\u8BDD", review: init.question ? "\u6C47\u603B\u56DE\u590D" : "\u6C47\u603B\u8BBE\u7F6E", activity: "\u5904\u7406\u8BE6\u60C5", second: "\u8BF7\u5176\u4ED6\u6210\u5458\u590D\u6838", file: init.file?.name, room: init.r?.title }[init.kind];
  return /* @__PURE__ */ React6.createElement("div", { className: "gohive", "data-palette": theme }, /* @__PURE__ */ React6.createElement("style", null, panel_default), /* @__PURE__ */ React6.createElement("div", { className: "go-titlebar row" }, /* @__PURE__ */ React6.createElement(Btn, { className: "go-fold", k: "panel", size: 20, "aria-expanded": !fold, title: fold ? "\u5C55\u5F00\u4FA7\u680F" : "\u6536\u8D77\u8702\u5DE2\u4FA7\u680F", onClick: () => foldUp(!fold) }), /* @__PURE__ */ React6.createElement("button", { className: "go-find row", onClick: () => showDialog({ kind: "search" }) }, /* @__PURE__ */ React6.createElement(I2, { k: "search", size: 16 }), /* @__PURE__ */ React6.createElement("span", { className: "grow cut" }, "\u641C\u7D22\u5BF9\u8BDD"), /* @__PURE__ */ React6.createElement("small", null, "\u2318 K")), /* @__PURE__ */ React6.createElement("span", { className: "grow" }), /* @__PURE__ */ React6.createElement("button", { className: "row go-exit", onClick: exit, "aria-label": "\u8FD4\u56DE DSH" }, /* @__PURE__ */ React6.createElement(I2, { k: "back", size: 14 }), "DSH")), data ? /* @__PURE__ */ React6.createElement("div", { className: "go-surface " + (fold ? "fold" : "") }, !fold && /* @__PURE__ */ React6.createElement(Sidebar, { ...props, ...{ navigate, page, selected, read: read2 } }), /* @__PURE__ */ React6.createElement("main", null, room ? /* @__PURE__ */ React6.createElement(Room, { key: room.id, r: room, ...props, drafts }) : page === "hive" ? /* @__PURE__ */ React6.createElement(Overview, { ...props }) : /* @__PURE__ */ React6.createElement(Extras, { ...props, page }))) : /* @__PURE__ */ React6.createElement("div", { className: "go-loader" }, /* @__PURE__ */ React6.createElement(I2, { k: "hive", size: 28 }), "\u6B63\u5728\u8FDE\u63A5\u672C\u673A\u8702\u5DE2\u2026"), error && !init && /* @__PURE__ */ React6.createElement("div", { role: "alert", className: "go-error" }, error, /* @__PURE__ */ React6.createElement("button", { className: "chip", onClick: () => {
    warn("");
    act("state");
  } }, "\u5237\u65B0")), init && /* @__PURE__ */ React6.createElement(Dialog, { key: init.kind, ...{ title, close, waiting } }, init.kind === "review" && room && /* @__PURE__ */ React6.createElement(ReviewDialog, { r: room, ...{ init, act, waiting, error, close } }), init.kind === "file" && /* @__PURE__ */ React6.createElement(FilePreview, { file: init.file }), init.kind === "second" && room && /* @__PURE__ */ React6.createElement(SecondLook, { r: room, nav: init, close }), init.kind === "activity" && room && /* @__PURE__ */ React6.createElement(Activity, { r: room, nav: init, now, close, openFile: (fields) => act("file", { ...fields, room: room.id }), initial: init.member, preview: (member) => request("preview", { room: room.id, member }), openSession }), init.kind === "search" && /* @__PURE__ */ React6.createElement(Search, { ...props }), init.kind === "activity" && error && /* @__PURE__ */ React6.createElement("p", { role: "alert" }, error), init.kind === "new" && data && /* @__PURE__ */ React6.createElement(NewRoom, { ...{ init, data, act, waiting, error } }), init.kind === "settings" && /* @__PURE__ */ React6.createElement(React6.Fragment, null, /* @__PURE__ */ React6.createElement("h3", null, "\u5916\u89C2"), /* @__PURE__ */ React6.createElement("div", { className: "row wrap" }, ["auto", "light", "dark"].map((k2, i) => /* @__PURE__ */ React6.createElement("button", { className: "chip", "aria-pressed": theme === k2, key: k2, onClick: () => {
    setTheme(k2);
    localStorage.setItem("hive.palette", k2);
  } }, ["\u8DDF\u968F\u7CFB\u7EDF", "\u6D45\u8272", "\u6DF1\u8272"][i])))), init.kind === "agent" && /* @__PURE__ */ React6.createElement(React6.Fragment, null, /* @__PURE__ */ React6.createElement("div", { className: "row" }, /* @__PURE__ */ React6.createElement(A2, { id: init.agent, size: 48 }), /* @__PURE__ */ React6.createElement("div", null, agent ? (agent.on || "\u672C\u673A") + " \xB7 " + auth(agent) : "\u672A\u68C0\u6D4B\u5230\u5DE5\u5177", /* @__PURE__ */ React6.createElement("small", { className: "line" }, agent?.version))), /* @__PURE__ */ React6.createElement("div", { className: "go-results" }, rooms.filter((r) => r.members.some((m2) => aid(m2.agent) === aid(init.agent))).map((r) => /* @__PURE__ */ React6.createElement("button", { key: r.id, className: "row full", onClick: () => enter(r.id) }, /* @__PURE__ */ React6.createElement(I2, { k: "chat" }), r.title))), agent?.id === "acp:workbuddy" && !agent.remote && /* @__PURE__ */ React6.createElement("p", null, "\u4F7F\u7528\u817E\u8BAF WorkBuddy Code CLI \u7684\u8D26\u53F7\u4E0E\u989D\u5EA6\u3002\u5B83\u4E0E WorkBuddy \u684C\u9762\u5E94\u7528\u7684\u767B\u5F55\u72B6\u6001\u53EF\u80FD\u4E0D\u540C\u3002"), agent?.id === "acp:workbuddy" && agent.installed && !agent.ready && /* @__PURE__ */ React6.createElement(React6.Fragment, null, /* @__PURE__ */ React6.createElement("p", null, agent.auth === "unavailable" ? "\u672A\u8FDE\u4E0A CLI\uFF0C\u8BF7\u5148\u91CD\u65B0\u68C0\u6D4B\u3002" : "\u8BF7\u5728\u7EC8\u7AEF\u8FD0\u884C\u4E0B\u9762\u7684\u547D\u4EE4\uFF0C\u6309\u63D0\u793A\u767B\u5F55\u6216\u8F93\u5165 /login\u3002\u5B8C\u6210\u540E\u91CD\u65B0\u68C0\u6D4B\u3002"), /* @__PURE__ */ React6.createElement("input", { className: "go-path", readOnly: true, "aria-label": "WorkBuddy \u767B\u5F55\u547D\u4EE4", onFocus: (e) => e.target.select(), value: "codebuddy" }), /* @__PURE__ */ React6.createElement("button", { disabled: !!waiting, className: "go-add", onClick: () => act("refresh") }, waiting ? "\u68C0\u6D4B\u4E2D\u2026" : "\u91CD\u65B0\u68C0\u6D4B\u767B\u5F55\u72B6\u6001"), error && /* @__PURE__ */ React6.createElement("p", { role: "alert" }, error)), agent?.id === "acp:pi" && /* @__PURE__ */ React6.createElement("p", null, "\u4F7F\u7528\u672C\u673A Pi \u7684\u6269\u5C55\u548C\u6743\u9650\u3002\u53EF\u5728\u4E0B\u65B9\u300C\u65B0\u4F1A\u8BDD\u9ED8\u8BA4\u8BBE\u7F6E\u300D\u4E2D\u9009\u62E9\u6A21\u578B\u3002\u8702\u5DE2\u5DE5\u5177\u53EA\u5728\u901A\u8FC7\u6B64\u63D2\u4EF6\u542F\u52A8\u7684 Pi \u4F1A\u8BDD\u5185\u52A0\u8F7D\u3002"), agent?.id === "acp:agy" && /* @__PURE__ */ React6.createElement("p", null, "\u901A\u8FC7 Antigravity CLI \u8FDE\u63A5\u3002", agent.installed ? "\u4F7F\u7528 CLI \u7684\u8D26\u53F7\u4E0E\u989D\u5EA6\u3002\u82E5\u63D0\u793A\u9700\u8981\u767B\u5F55\uFF0C\u8BF7\u6309\u63D2\u4EF6\u8BF4\u660E\u5B8C\u6210 CLI \u767B\u5F55\u540E\u91CD\u65B0\u68C0\u6D4B\u3002" : "\u8BF7\u5B89\u88C5\u652F\u6301 agy acp \u7684 CLI \u540E\u91CD\u65B0\u68C0\u6D4B\u3002"), agent?.ready && !agent.remote && agent.defaults && /* @__PURE__ */ React6.createElement(Defaults, { ...{ agent, act, waiting, error } }), agent?.ready && !agent.remote && /* @__PURE__ */ React6.createElement("button", { className: "go-add", onClick: () => newGroup(agent.id, true) }, "\u5355\u72EC\u5BF9\u8BDD"), agent?.ready && /* @__PURE__ */ React6.createElement("button", { className: "go-add", onClick: () => newGroup(agent.id) }, "\u7531 ", name(init.agent), " \u7275\u5934\u5EFA\u7FA4")), init.kind === "room" && /* @__PURE__ */ React6.createElement(React6.Fragment, null, /* @__PURE__ */ React6.createElement("p", null, init.r.folder), /* @__PURE__ */ React6.createElement(Summary, { r: room || init.r, act }), (room || init.r).members.map((m2) => /* @__PURE__ */ React6.createElement(Member, { ...{ m: m2, catalog }, key: m2.id, busy: !!waiting, apply: (v2) => act("member", { room: init.r.id, member: m2.id, model: v2.model, effort: v2.effort, confirm: true }), save: (mode) => act("mode", { room: init.r.id, member: m2.id, mode, confirm: true }) })), error && /* @__PURE__ */ React6.createElement("p", { role: "alert", className: "error" }, error), /* @__PURE__ */ React6.createElement("button", { className: "go-add", disabled: !!waiting || (room || init.r).paused, onClick: () => act("stop", { room: init.r.id }).then((ok) => {
    if (ok) close();
  }) }, "\u5168\u90E8\u6682\u505C"))));
}
var inject = ["slots", "layout"];
function apply(ctx) {
  const openSession = (id) => {
    const workspace = ctx.get?.("uiWorkspace");
    const sessions = ctx.get?.("sessions");
    if (!workspace?.openSession || !sessions?.list?.getSnapshot()?.byId?.[id]) return false;
    workspace.openSession(id);
    return true;
  };
  ctx.slots.inject("main", () => ctx.slots.register({ name: "main", key: "local-hive" }, () => /* @__PURE__ */ React6.createElement(Panel, { openSession, exit: () => ctx.layout.selectPanel(null) })));
  ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({ name: "sidebar.panellist", id: "local-hive", order: 16, label: "\u8702\u5DE2" }, ({ size }) => /* @__PURE__ */ React6.createElement(I2, { k: "hive", size })));
}

return module.exports}})
