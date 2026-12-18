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
          for (var j = 0; j < e.getLength(); j++) {
            num[i + j] ^= QRMath.gexp(QRMath.glog(this.get(i)) + QRMath.glog(e.get(j)));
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
        for (var x = 0; x < e.getLength(); x++) {
          num[x] ^= QRMath.gexp(QRMath.glog(e.get(x)) + ratio);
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
      getMask: function(maskPattern, i, j) {
        switch (maskPattern) {
          case QRMaskPattern.PATTERN000:
            return (i + j) % 2 === 0;
          case QRMaskPattern.PATTERN001:
            return i % 2 === 0;
          case QRMaskPattern.PATTERN010:
            return j % 3 === 0;
          case QRMaskPattern.PATTERN011:
            return (i + j) % 3 === 0;
          case QRMaskPattern.PATTERN100:
            return (Math.floor(i / 2) + Math.floor(j / 3)) % 2 === 0;
          case QRMaskPattern.PATTERN101:
            return i * j % 2 + i * j % 3 === 0;
          case QRMaskPattern.PATTERN110:
            return (i * j % 2 + i * j % 3) % 2 === 0;
          case QRMaskPattern.PATTERN111:
            return (i * j % 3 + (i + j) % 2) % 2 === 0;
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
        for (var j = 0; j < count; j++) {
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
            for (var x = 0; x < this.dataList.length; x++) {
              var data = this.dataList[x];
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
          var y = row * cs;
          for (var col = 0; col < this.modules[row].length; col++) {
            var x = col * cs;
            var dark = this.modules[row][col];
            if (dark) {
              qr_mc.beginFill(0, 100);
              qr_mc.moveTo(x, y);
              qr_mc.lineTo(x + cs, y);
              qr_mc.lineTo(x + cs, y + cs);
              qr_mc.lineTo(x, y + cs);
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
          for (var j = 0; j < pos.length; j++) {
            var row = pos[i];
            var col = pos[j];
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
        for (var x = 0; x < 18; x++) {
          mod = !test && (bits >> x & 1) === 1;
          this.modules[x % 3 + this.moduleCount - 8 - 3][Math.floor(x / 3)] = mod;
        }
      },
      setupTypeInfo: function(test, maskPattern) {
        var data = this.errorCorrectLevel << 3 | maskPattern;
        var bits = QRUtil.getBCHTypeInfo(data);
        var mod;
        for (var v = 0; v < 15; v++) {
          mod = !test && (bits >> v & 1) === 1;
          if (v < 6) {
            this.modules[v][8] = mod;
          } else if (v < 8) {
            this.modules[v + 1][8] = mod;
          } else {
            this.modules[this.moduleCount - 15 + v][8] = mod;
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
      for (var x = 0; x < rsBlocks.length; x++) {
        totalDataCount += rsBlocks[x].dataCount;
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
        for (var x = 0; x < ecdata[r].length; x++) {
          var modIndex = x + modPoly.getLength() - ecdata[r].length;
          ecdata[r][x] = modIndex >= 0 ? modPoly.get(modIndex) : 0;
        }
      }
      var totalCodeCount = 0;
      for (var y = 0; y < rsBlocks.length; y++) {
        totalCodeCount += rsBlocks[y].totalCount;
      }
      var data = new Array(totalCodeCount);
      var index = 0;
      for (var z = 0; z < maxDcCount; z++) {
        for (var s = 0; s < rsBlocks.length; s++) {
          if (z < dcdata[s].length) {
            data[index++] = dcdata[s][z];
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
var React2 = __toESM(require("react"), 1);

// controls.jsx
var React = __toESM(require("react"), 1);
var import_QRCode = __toESM(require_QRCode(), 1);

// model.js
var aid = (id) => {
  const key = id?.split("@")[0];
  return key?.replace(/^acp:(dsh|agy|pi|workbuddy)$/, "$1");
};
var name = (id) => ({ dsh: "DSH", codex: "Codex", claude: "Claude", agy: "Antigravity", pi: "Pi", workbuddy: "WorkBuddy", you: "\u6211" })[aid(id)] || id;
var initialMembers = (local, lead, solo) => solo ? [lead] : [...new Set([...local.filter((id) => ["acp:dsh", "claude", "codex"].includes(id)), lead].filter(Boolean))];
var ago = (t, now = Date.now()) => {
  const m = Math.floor((now - t) / 6e4);
  return m < 1 ? "\u521A\u521A" : m < 60 ? m + " \u5206\u949F\u524D" : m < 1440 ? Math.floor(m / 60) + " \u5C0F\u65F6\u524D" : new Date(t).toLocaleDateString("zh-CN");
};
var pending = (r) => r.tasks.some((t) => t.state === "need") || r.members.some((m) => m.waiting || m.asks.length);
var busy = (r) => !r.paused && r.members.some((m) => m.busy);
var visibleEvents = (r) => r.events.filter((e) => !e.added && !e.hidden);
var activity = (rooms) => rooms.flatMap((r) => visibleEvents(r).map((e) => ({ ...e, room: r.id }))).sort((a, b) => b.time - a.time);
var holding = (r, id) => r.tasks.find((t) => aid(t.who) === aid(id) && ["doing", "need"].includes(t.state));
function sample(now) {
  const at = (m) => now - m * 6e4;
  function group(id, title, agents) {
    const members = agents.map((agent) => ({ id: agent, agent, asks: [], busy: false }));
    const tasks = [], events = [], history = [];
    const r = { id, title, members, tasks, events, history, updated: 0, device: "\u516C\u53F8\u7535\u8111", demo: true, sample: true };
    const log = (m, by, message, more = {}) => {
      const time = at(m);
      events.push({ id: id + "-" + events.length, time, by, kind: "say", message, ...more });
      if (!more.direct) r.updated = Math.max(r.updated, time);
    };
    function add(m, title2, steps) {
      const id2 = "t" + (tasks.length + 1);
      tasks.push({ id: id2, title: title2, steps, step: 0, state: "open" });
      history.push({ time: at(m), id: id2, change: { state: "open", step: 0 } });
    }
    function update(m, i, who, state, step = 0, result = "", files = []) {
      const t = tasks[i - 1];
      const change = { state, step, who };
      Object.assign(t, change, { result, time: at(m), files });
      history.push({ time: at(m), id: t.id, change });
      r.updated = Math.max(r.updated, at(m));
      if (state === "doing" && step > 0) return;
      log(m, who, { doing: "\u8BA4\u9886\u4E86", done: "\u505A\u5B8C\u4E86", need: "\u7B49\u4F60\u51B3\u5B9A" }[state] + "\u300C" + t.title + "\u300D", { task: t.id, state, kind: "note", files });
    }
    return { r, log, add, update };
  }
  const a = group("sample-login", "\u767B\u5F55\u91CD\u6784", ["claude", "codex", "dsh"]);
  a.log(57, "you", "\u767B\u5F55\u91CD\u505A\u4E00\u4E0B\uFF0C\u91CD\u70B9\u662F\u522B\u91CD\u590D\u63D0\u4EA4");
  a.log(55.6, "claude", "\u770B\u5B8C\u4E86\uFF0C\u5206\u6210\u4E94\u4EF6\u4E8B\uFF0C\u8C01\u6709\u7A7A\u8C01\u8BA4\u9886\u3002");
  [["\u627E\u51FA\u91CD\u590D\u63D0\u4EA4", ["\u8BFB\u767B\u5F55\u4EE3\u7801", "\u627E\u8C03\u7528\u5B83\u7684\u5730\u65B9", "\u590D\u73B0\u4E00\u6B21"]], ["\u7ED9\u63D0\u4EA4\u6309\u94AE\u4E0A\u9501", ["\u52A0\u9501", "\u51FA\u9519\u65F6\u89E3\u5F00"]], ["\u8865\u767B\u5F55\u6D4B\u8BD5", ["\u642D\u597D\u6D4B\u8BD5", "\u6D4B\u8FDE\u70B9", "\u6D4B\u8D85\u65F6", "\u6D4B\u51FA\u9519\u91CD\u8BD5", "\u5168\u90E8\u8DD1\u4E00\u904D"]], ["\u6539\u63A5\u53E3\u8D85\u65F6", ["\u6539\u8D85\u65F6", "\u52A0\u91CD\u8BD5\u63D0\u793A", "\u8BD5\u4E00\u6B21"]], ["\u5199\u66F4\u65B0\u8BF4\u660E", ["\u5199\u8349\u7A3F", "\u5B9A\u7A3F"]]].forEach(([title, steps]) => a.add(55.5, title, steps));
  a.update(54, 1, "codex", "doing");
  a.update(53, 4, "dsh", "doing");
  a.log(46, "codex", "\u53EA\u770B lib/auth \u5C31\u591F\u5417\uFF1F", { to: ["claude"] });
  a.log(45.4, "claude", "\u591F\uFF0C\u522B\u7684\u5730\u65B9\u6CA1\u8C03\u7528\u5B83\u3002", { to: ["codex"], quote: "Codex\uFF1A\u53EA\u770B lib/auth \u5C31\u591F\u5417\uFF1F" });
  a.update(40, 1, "codex", "done", 3, "\u8FDE\u70B9\u4E24\u6B21\u4F1A\u53D1\u51FA\u4E24\u4E2A\u8BF7\u6C42", ["notes/duplicate-submit.md", "lib/auth/submit.dart", "test/submit_twice_test.dart", "notes/trace.png"]);
  a.log(39.6, "codex", "\u627E\u5230\u4E86\uFF1A\u8FDE\u70B9\u4E24\u6B21\u4F1A\u53D1\u51FA\u4E24\u4E2A\u8BF7\u6C42\u3002\n\n\u590D\u73B0\uFF1A\u6162\u7F51\u4E0B\u8FDE\u70B9\u300C\u767B\u5F55\u300D\uFF0C\u80FD\u770B\u5230\u4E24\u4E2A\u4E00\u6837\u7684\u8BF7\u6C42\uFF0C\u95F4\u9694\u7EA6 180 \u6BEB\u79D2\u3002\n\u539F\u56E0\uFF1Asubmit() \u7B49\u8FD4\u56DE\u65F6\u6CA1\u6709\u6321\u4F4F\u7B2C\u4E8C\u6B21\u70B9\u51FB\uFF0C\u6309\u94AE\u53EA\u662F\u53D8\u7070\uFF0C\u70B9\u51FB\u7167\u6837\u8FDB\u6765\u3002\n\u5F71\u54CD\uFF1A\u7B2C\u4E8C\u4E2A\u8BF7\u6C42\u4F1A\u8BA9\u7B2C\u4E00\u4E2A\u7684\u767B\u5F55\u72B6\u6001\u5931\u6548\uFF0C\u767B\u5F55\u540E\u9A6C\u4E0A\u88AB\u9000\u51FA\u3002\n\u5EFA\u8BAE\uFF1A\u8FDB\u5165 submit() \u5C31\u8BB0\u4E0B\u6B63\u5728\u63D0\u4EA4\uFF0C\u8FD4\u56DE\u6216\u51FA\u9519\u65F6\u518D\u653E\u5F00\u3002\n\n\u6CA1\u6709\u6539\u4EFB\u4F55\u4EE3\u7801\u3002");
  a.update(38, 2, "claude", "doing");
  a.update(21, 2, "claude", "done", 2, "\u9501\u597D\u4E86\uFF0C\u51FA\u9519\u4E5F\u4F1A\u89E3\u5F00\u3002", ["lib/auth/submit_button.dart"]);
  a.log(20.8, "claude", "\u9501\u597D\u4E86\uFF0C\u51FA\u9519\u4E5F\u4F1A\u89E3\u5F00\u3002");
  a.update(19, 3, "codex", "doing");
  a.log(12, "dsh", "\u8D85\u65F6\u4ECE 60 \u79D2\u6539\u6210 15 \u79D2\uFF0C\u6D4B\u8BD5\u8981\u8DDF\u7740\u6539\u3002", { to: ["codex"] });
  a.log(11.4, "codex", "\u597D\uFF0C\u6211\u8FD9\u8FB9\u4E00\u8D77\u6539\u3002", { to: ["dsh"], quote: "DSH\uFF1A\u8D85\u65F6\u4ECE 60 \u79D2\u6539\u6210 15 \u79D2\uFF0C\u6D4B\u8BD5\u8981\u8DDF\u7740\u6539\u3002" });
  a.update(9, 3, "codex", "doing", 2);
  a.update(1, 3, "codex", "doing", 3);
  a.log(0.05, "codex", "\u9501\u653E\u5728 submit \u91CC\uFF0C\u8FD8\u662F\u653E\u5728\u6309\u94AE\u4E0A\uFF1F", { to: ["claude"], direct: true });
  Object.assign(a.r.members[1], { busy: true, doing: "\u7F16\u8F91 login_test.dart" });
  Object.assign(a.r.members[2], { busy: true, doing: "\u8BFB\u53D6 api.dart" });
  const b = group("sample-ship", "\u53D1\u7248\u68C0\u67E5", ["dsh", "agy"]);
  b.log(35, "you", "\u4ECA\u665A\u60F3\u53D1\u7248\uFF0C\u5E2E\u6211\u8FC7\u4E00\u904D");
  b.add(34.4, "\u67E5\u5B89\u88C5\u5305\u5927\u5C0F", ["\u6253\u5305", "\u548C\u4E0A\u4E00\u7248\u6BD4"]);
  b.add(34.4, "\u9009\u7B7E\u540D\u5BC6\u94A5", []);
  b.update(33, 1, "agy", "doing");
  b.update(24, 1, "agy", "done", 2, "\u5C0F\u4E86 1.2 MB");
  b.log(23.8, "agy", "\u5B89\u88C5\u5305\u5C0F\u4E86 1.2 MB\uFF0C\u6CA1\u6709\u5F02\u5E38\u3002");
  b.update(6, 2, "dsh", "doing");
  b.update(5.8, 2, "dsh", "need");
  Object.assign(b.r.tasks[1], { question: "\u8FD9\u6B21\u7528\u54EA\u4E00\u628A\u7B7E\u540D\u5BC6\u94A5\uFF1F", options: ["\u6B63\u5F0F\u5BC6\u94A5", "\u6D4B\u8BD5\u5BC6\u94A5"] });
  b.r.events.at(-1).message = "\u95EE\u4F60\uFF1A\u8FD9\u6B21\u7528\u54EA\u4E00\u628A\u7B7E\u540D\u5BC6\u94A5\uFF1F";
  b.r.members[0].waiting = true;
  return [a.r, b.r];
}
function rewind(rooms, head) {
  if (!head) return rooms;
  return rooms.flatMap((r) => {
    const events = r.events.filter((e) => e.time <= head);
    if (!events.length) return [];
    const hist = (r.history || []).filter((h) => h.time <= head);
    const tasks = r.tasks.flatMap((t) => {
      const rows = hist.filter((h) => h.id === t.id);
      if (!rows.length) return [];
      const item = { id: t.id, title: t.title, steps: t.steps, state: "open", step: 0 };
      for (const h of rows) Object.assign(item, h.change, { time: h.time });
      if (item.state === "done") Object.assign(item, { result: t.result, files: t.files });
      return [item];
    });
    const members = r.members.map((m) => ({ ...m, asks: [], doing: void 0, waiting: tasks.some((t) => t.who === m.id && t.state === "need"), busy: tasks.some((t) => t.who === m.id && t.state === "doing") }));
    return [{ ...r, tasks, events, members, done: false, paused: false, updated: Math.max(events.at(-1).time, hist.at(-1)?.time || 0) }];
  });
}
var scene = (rooms, catalog, example) => {
  const people = rooms.flatMap((r) => r.members.map((m) => ({ ...m, room: r.id, task: holding(r, m.id) })));
  const local = { label: example ? "\u8FD9\u53F0\u7535\u8111" : "\u8FD9\u53F0 Mac", cells: [{ id: "you", agent: "you" }] };
  if (example) {
    local.cells.push({ id: "dsh-local", agent: "dsh" });
    return [local, { label: "\u516C\u53F8\u7535\u8111", cells: ["claude", "codex", "dsh", "dsh", "agy"].map((agent, i) => people.find((m) => m.agent === agent && m.room === (i < 3 ? "sample-login" : "sample-ship")) || { id: agent, agent }) }];
  }
  const groups = /* @__PURE__ */ new Map([["local", local]]);
  for (const a of catalog.filter((x) => x.installed)) {
    const key = a.host || "local";
    if (!groups.has(key)) groups.set(key, { label: a.on || key, cells: [] });
    const group = groups.get(key);
    const all = people.filter((m) => (m.host || "local") === key && aid(m.agent) === aid(a.id));
    const active = all.filter((m) => m.busy || m.waiting);
    group.cells.push({ ...active[0] || all[0] || { id: a.id, agent: a.id }, catalogId: a.id });
  }
  return [...groups.values()];
};

// controls.jsx
var { useState, useRef, useMemo } = React;
var modeTitle = (m) => ({ "read-only": "\u53EA\u8BFB", auto: "\u81EA\u52A8\u7F16\u8F91", plan: "\u4EC5\u89C4\u5212", default: "\u5DE5\u5177\u9ED8\u8BA4", acceptEdits: "\u5141\u8BB8\u7F16\u8F91", "accept-edits": "\u5141\u8BB8\u7F16\u8F91" })[m] || m || "\u5DE5\u5177\u9ED8\u8BA4";
function Mode({ id, modes = [], value, change, disabled }) {
  if (modes.length < 2) return /* @__PURE__ */ React.createElement("small", null, modeTitle(value));
  return /* @__PURE__ */ React.createElement("select", { disabled, value, "aria-label": name(id) + " \u6743\u9650", onChange: (e) => change(e.target.value) }, !modes.includes(value) && /* @__PURE__ */ React.createElement("option", { disabled: true, value }, modeTitle(value)), modes.map((m) => /* @__PURE__ */ React.createElement("option", { key: m, value: m }, modeTitle(m))));
}
function Member({ m, catalog, save, busy: busy2, apply: apply2 }) {
  const [mode, choose] = useState("");
  const agent = catalog.find((a) => a.id === m.agent);
  const modes = agent?.modes || [];
  const [draft, edit] = useState(), [ok, done] = useState("");
  const value = m.selection || agent?.defaults || {};
  const currentChoice = { model: value.model || agent?.options?.model || "", effort: value.effort || "" };
  const locked = busy2 || m.busy || m.waiting || !!m.asks.length;
  const current = m.mode || modes[0];
  return /* @__PURE__ */ React.createElement("div", { className: "row wrap go-info" }, /* @__PURE__ */ React.createElement("b", { className: "grow" }, name(m.agent), " \xB7 ", m.device || "\u672C\u673A"), /* @__PURE__ */ React.createElement("small", null, m.offline ? "\u79BB\u7EBF" : m.doing || (m.busy ? "\u5DE5\u4F5C\u4E2D" : "\u7A7A\u95F2")), !m.host && /* @__PURE__ */ React.createElement(Mode, { id: m.agent, modes, value: mode || current, disabled: busy2, change: choose }), mode && mode !== current && /* @__PURE__ */ React.createElement("button", { disabled: busy2, className: "chip on", onClick: async () => {
    if (await save(mode)) choose("");
  } }, "\u786E\u8BA4\u66F4\u6539\u6743\u9650"), !m.host && agent && /* @__PURE__ */ React.createElement("div", { className: "go-choicebox" }, /* @__PURE__ */ React.createElement(ModelPicker, { agent, value: draft || currentChoice, member: m, disabled: locked, change: (v) => {
    edit(v);
    done("");
  } }), /* @__PURE__ */ React.createElement("div", { className: "row wrap" }, /* @__PURE__ */ React.createElement("small", { className: "grow" }, m.issue || ok || (locked ? "\u672C\u8F6E\u7ED3\u675F\u540E\u53EF\u5207\u6362" : m.live ? "\u5F53\u524D\u4F1A\u8BDD" : m.previous ? "\u4E0A\u6B21\u4F7F\u7528" : "\u4E0B\u6B21\u542F\u52A8\u65F6\u5E94\u7528")), draft && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("button", { className: "chip", disabled: busy2, onClick: () => edit() }, "\u53D6\u6D88"), /* @__PURE__ */ React.createElement("button", { className: "chip on", disabled: locked || !draft.model, onClick: async () => {
    if (await apply2(draft)) {
      edit();
      done(m.live ? "\u5DF2\u5E94\u7528\u5230\u672C\u4F1A\u8BDD" : "\u5DF2\u4FDD\u5B58\uFF0C\u4E0B\u6B21\u542F\u52A8\u65F6\u5E94\u7528");
    }
  } }, "\u4EC5\u66F4\u6539\u672C\u7FA4")))));
}
function Assign({ t, r, send, busy: busy2 }) {
  const [to, pick] = useState("");
  const choices = r.members.filter((m) => m.id !== t.who && !m.offline);
  if (!choices.length) return null;
  return /* @__PURE__ */ React.createElement("div", { className: "row wrap" }, /* @__PURE__ */ React.createElement("select", { value: to, "aria-label": "\u6539\u6D3E\u7ED9", disabled: !!busy2, onChange: (e) => pick(e.target.value) }, /* @__PURE__ */ React.createElement("option", { value: "" }, "\u9009\u62E9\u6210\u5458"), choices.map((m) => /* @__PURE__ */ React.createElement("option", { key: m.id, value: m.id }, name(m.agent), " ", m.device || ""))), /* @__PURE__ */ React.createElement("button", { className: "chip on", disabled: !choices.some((c) => c.id === to) || !!busy2, onClick: async () => {
    if (await send("assign", { task: t.id, to })) pick("");
  } }, r.paused ? "\u6539\u6D3E\u5E76\u7EE7\u7EED" : "\u786E\u8BA4\u6307\u6D3E"));
}
function read(f) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(Error("\u6587\u4EF6\u8BFB\u53D6\u5931\u8D25"));
    reader.onload = () => resolve({ name: f.name, size: f.size, mediaType: f.type || "application/octet-stream", data: reader.result.split(",")[1] });
    reader.readAsDataURL(f);
  });
}
function Files({ files, set, disabled, loading }) {
  const ref = useRef(), [error, warn] = useState("");
  async function add(e) {
    const input = [...e.target.files];
    e.target.value = "";
    if (!input.length) return;
    const all = [...files, ...input];
    if (all.length > 6 || all.some((f) => !f.size || f.size > 2097152) || all.reduce((a, f) => a + f.size, 0) > 2621440) return warn("\u6700\u591A 6 \u4E2A\u975E\u7A7A\u6587\u4EF6\uFF0C\u6BCF\u4E2A\u4E0D\u8D85\u8FC7 2 MiB\uFF0C\u5408\u8BA1\u4E0D\u8D85\u8FC7 2.5 MiB");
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
  return /* @__PURE__ */ React.createElement("div", { className: "row wrap go-files" }, /* @__PURE__ */ React.createElement("input", { hidden: true, ref, type: "file", multiple: true, onChange: add }), /* @__PURE__ */ React.createElement("button", { className: "chip", disabled, onClick: () => ref.current.click() }, "\uFF0B \u9644\u4EF6"), files.map((f, i) => /* @__PURE__ */ React.createElement("button", { key: i, className: "chip cut", title: "\u79FB\u9664 " + f.name, disabled, onClick: () => {
    set(files.filter((_, j) => j !== i));
    warn("");
  } }, f.name, " \xD7")), error && /* @__PURE__ */ React.createElement("small", { role: "alert", className: "error" }, error));
}
function download(file) {
  const blob = new Blob([Uint8Array.from(atob(file.data), (x) => x.charCodeAt(0))], { type: "application/octet-stream" });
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
    const q = new import_QRCode.default(-1, 1);
    q.addData(pair.link);
    q.make();
    const n2 = q.getModuleCount();
    let d2 = "";
    for (let y = 0; y < n2; y++) for (let x = 0; x < n2; x++) if (q.isDark(y, x)) d2 += "M" + x + " " + y + "h1v1h-1Z";
    return { n: n2, d: d2 };
  }, [pair.link]);
  return /* @__PURE__ */ React.createElement("div", { className: "go-pair" }, /* @__PURE__ */ React.createElement("svg", { "aria-label": "\u4E00\u6B21\u6027\u914D\u5BF9\u4E8C\u7EF4\u7801", width: "232", height: "232", viewBox: "-4 -4 " + (n + 8) + " " + (n + 8), shapeRendering: "crispEdges" }, /* @__PURE__ */ React.createElement("rect", { x: "-4", y: "-4", width: n + 8, height: n + 8, fill: "white" }), /* @__PURE__ */ React.createElement("path", { fill: "black", d })), /* @__PURE__ */ React.createElement("p", null, "\u7528 DSH Go \u626B\u7801\uFF0C\u6216\u5728\u53E6\u4E00\u53F0\u7535\u8111\u4E2D\u7C98\u8D34\u94FE\u63A5\u3002\u4EC5\u9650\u672C\u4EBA\u4F7F\u7528\uFF0C\u6709\u6548\u81F3 ", new Date(pair.expires).toLocaleTimeString(), "\u3002"), /* @__PURE__ */ React.createElement("div", { className: "row" }, /* @__PURE__ */ React.createElement("button", { className: "chip", onClick: () => show(!reveal) }, reveal ? "\u9690\u85CF" : "\u67E5\u770B", "\u914D\u5BF9\u94FE\u63A5"), /* @__PURE__ */ React.createElement("button", { disabled, className: "chip on", onClick: stop }, "\u4F5C\u5E9F\u914D\u5BF9\u7801")), reveal && /* @__PURE__ */ React.createElement("textarea", { readOnly: true, rows: 4, onFocus: (e) => e.target.select(), value: pair.link }));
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
  return /* @__PURE__ */ React.createElement("div", { className: "go-extra scroll" }, /* @__PURE__ */ React.createElement("h1", null, "\u8BBE\u5907"), /* @__PURE__ */ React.createElement("div", { className: "row" }, /* @__PURE__ */ React.createElement("b", { className: "grow" }, "\u8FD9\u53F0 Mac \xB7 ", net.enabled ? net.listening ? "\u5C40\u57DF\u7F51\u5DF2\u5F00\u542F" : "\u5DF2\u542F\u7528\uFF0C\u7B49\u5F85\u8FDE\u63A5" : "\u8DE8\u8BBE\u5907\u8FDE\u63A5\u5DF2\u5173\u95ED"), net.enabled && /* @__PURE__ */ React.createElement("button", { className: "chip", disabled: locked, onClick: () => run("off") }, "\u5173\u95ED\u8FDE\u63A5")), net.devices.length > 0 && /* @__PURE__ */ React.createElement("div", { className: "glass" }, net.devices.map((d) => /* @__PURE__ */ React.createElement("div", { className: "row go-info", key: d.id }, /* @__PURE__ */ React.createElement("span", { className: "grow" }, d.name, " \xB7 ", d.platform, /* @__PURE__ */ React.createElement("small", { className: "line" }, d.online ? "\u5728\u7EBF" : "\u79BB\u7EBF", " \xB7 ", d.id.slice(0, 10))), remove === d.id ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("button", { className: "chip", onClick: () => ask(null) }, "\u53D6\u6D88"), /* @__PURE__ */ React.createElement("button", { disabled: locked, className: "chip on", onClick: () => run("remove", d.id) }, "\u786E\u8BA4\u64A4\u9500\u4FE1\u4EFB")) : /* @__PURE__ */ React.createElement("button", { className: "chip", onClick: () => ask(d.id) }, "\u79FB\u9664")))), /* @__PURE__ */ React.createElement("div", { className: "glass" }, /* @__PURE__ */ React.createElement("h3", null, "\u5728\u540C\u4E00\u5C40\u57DF\u7F51\u914D\u5BF9"), /* @__PURE__ */ React.createElement("p", null, "\u53D7\u4FE1\u8BBE\u5907\u53EF\u4EE5\u67E5\u770B\u4F1A\u8BDD\u3001\u8C03\u7528\u672C\u673A Agent\u3001\u5BA1\u6279\u5DE5\u5177\u8BF7\u6C42\uFF0C\u5E76\u53EF\u80FD\u8BFB\u5199\u6587\u4EF6\u548C\u6D88\u8017\u989D\u5EA6\u3002\u4EC5\u5728\u53EF\u4FE1\u7F51\u7EDC\u4E0E\u81EA\u5DF1\u7684\u8BBE\u5907\u914D\u5BF9\u3002\u5173\u95ED\u8FDE\u63A5\u4F1A\u65AD\u5F00\u8BBE\u5907\uFF0C\u4FDD\u7559\u4FE1\u4EFB\u8BB0\u5F55\u3002\u91CD\u65B0\u542F\u7528\u65F6\u4F1A\u5C1D\u8BD5\u91CD\u8FDE\u3002"), net.pairing ? /* @__PURE__ */ React.createElement(PairCode, { key: net.pairing.expires, pair: net.pairing, stop: () => run("cancel"), disabled: locked }) : /* @__PURE__ */ React.createElement(React.Fragment, null, net.interfaces.length ? /* @__PURE__ */ React.createElement("div", { className: "row" }, "\u672C\u673A\u5730\u5740 ", /* @__PURE__ */ React.createElement("select", { "aria-label": "\u672C\u673A\u5730\u5740", value: ip, disabled: net.enabled || locked, onChange: (e) => {
    select(e.target.value);
    check(false);
  } }, net.interfaces.map((i) => /* @__PURE__ */ React.createElement("option", { key: i.ip, value: i.ip }, i.name, " \xB7 ", i.ip)))) : /* @__PURE__ */ React.createElement("p", null, "\u672A\u627E\u5230\u53EF\u7528\u7684\u5C40\u57DF\u7F51 IPv4 \u5730\u5740\u3002\u8BF7\u5148\u8FDE\u63A5\u53EF\u4FE1\u7F51\u7EDC\u3002"), /* @__PURE__ */ React.createElement("label", { className: "row go-trust" }, /* @__PURE__ */ React.createElement("input", { type: "checkbox", disabled: locked || !ip, checked, onChange: (e) => check(e.target.checked) }), "\u6211\u4E86\u89E3\u4E0A\u8FF0\u6743\u9650\uFF0C\u5141\u8BB8\u53D7\u4FE1\u8BBE\u5907\u8BBF\u95EE"), /* @__PURE__ */ React.createElement("div", { className: "row wrap" }, /* @__PURE__ */ React.createElement("button", { className: "go-action", disabled: blocked, onClick: () => run("pair") }, net.enabled ? "\u751F\u6210\u4E00\u6B21\u6027\u914D\u5BF9\u7801" : "\u5F00\u542F\u5E76\u751F\u6210\u914D\u5BF9\u7801"), !net.enabled && /* @__PURE__ */ React.createElement("button", { className: "chip", disabled: blocked, onClick: () => run("enable") }, "\u4EC5\u91CD\u8FDE\u53D7\u4FE1\u8BBE\u5907")), /* @__PURE__ */ React.createElement("h3", null, "\u52A0\u5165\u53E6\u4E00\u53F0\u7535\u8111"), /* @__PURE__ */ React.createElement("div", { className: "row" }, /* @__PURE__ */ React.createElement("input", { className: "grow go-path", "aria-label": "\u4E00\u6B21\u6027\u914D\u5BF9\u94FE\u63A5", type: "password", autoComplete: "off", placeholder: "\u7C98\u8D34 dshgo://pair \u94FE\u63A5", value: link, onChange: (e) => type(e.target.value) }), /* @__PURE__ */ React.createElement("button", { className: "chip on", disabled: blocked || !link.trim(), onClick: () => run("join") }, "\u786E\u8BA4\u52A0\u5165")))), /* @__PURE__ */ React.createElement("small", null, "\u9000\u51FA DSH \u540E\u8FDE\u63A5\u5173\u95ED\u3002\u4F5C\u5E9F\u914D\u5BF9\u7801\u4E0D\u4F1A\u65AD\u5F00\u5DF2\u8FDE\u63A5\u7684\u8BBE\u5907\u3002\u5173\u95ED\u524D\u8BF7\u5148\u6682\u505C\u9700\u8981\u505C\u6B62\u7684\u4EFB\u52A1\u3002"));
}
function Summary({ r, act }) {
  const lines = r.events.filter((e) => e.kind === "say");
  const done = r.tasks.filter((t) => t.state === "done");
  const need = r.tasks.filter((t) => t.state === "need");
  const files = r.events.flatMap((e) => e.attachments || []);
  return /* @__PURE__ */ React.createElement("div", { className: "glass go-summary" }, /* @__PURE__ */ React.createElement("b", null, r.paused ? "\u6682\u505C\u4E2D" : r.failed ? "\u6709\u6210\u5458\u672A\u63D0\u4EA4" : r.done ? "\u5DF2\u590D\u6838" : r.each ? "\u5404\u60F3\u5404\u7684" : "\u5206\u5DE5\u505A"), " \xB7 ", lines.length, " \u6761\u53D1\u8A00 \xB7 \u5B8C\u6210 ", done.length, "/", r.tasks.length, " \u4EF6", r.tasks.filter((t) => t.state === "failed").map((t) => /* @__PURE__ */ React.createElement("p", { key: t.id, className: "error" }, name(t.who), " \xB7 ", t.result)), need.map((t) => /* @__PURE__ */ React.createElement("p", { key: t.id }, "\u7B49\u4F60\u51B3\u5B9A \xB7 ", t.question || t.title)), done.map((t) => /* @__PURE__ */ React.createElement("p", { key: t.id }, name(t.who), " \xB7 ", t.result || t.title)), r.tasks.filter((t) => !t.who && t.state === "open").map((t) => /* @__PURE__ */ React.createElement("p", { key: t.id }, "\u5F85\u8BA4\u9886 \xB7 ", t.title)), files.map((f) => /* @__PURE__ */ React.createElement("button", { className: "chip", key: f.id, onClick: () => act("file", { room: r.id, file: f.id }) }, "\u4E0B\u8F7D ", f.name)));
}
var levels = { off: "\u5173\u95ED", enabled: "\u6A21\u578B\u9ED8\u8BA4", minimal: "\u6700\u5C0F", low: "\u4F4E", medium: "\u4E2D", high: "\u9AD8", xhigh: "\u6781\u9AD8", max: "\u6700\u9AD8", ultra: "\u8D85\u9AD8", persistent: "\u6301\u7EED" };
var levelName = (v) => levels[v] || v || "\u81EA\u52A8";
var agentName = (id) => id === "claude" ? "Claude Code" : name(id);
var titleOf = (a, id) => a?.options?.models?.find((m) => m.id === id)?.label || id || "\u5DE5\u5177\u9ED8\u8BA4";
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
  if (!opts) return /* @__PURE__ */ React.createElement("small", null, a?.checking ? "\u6B63\u5728\u8BFB\u53D6\u6A21\u578B\u2026" : "\u6682\u65E0\u53EF\u7528\u6A21\u578B\uFF0C\u8BF7\u5728 Agent \u91CD\u65B0\u68C0\u6D4B");
  const models = member?.models || opts.models;
  const label = agentName(a.id);
  const id = value.model || opts.model;
  const row = models.find((x) => x.id === id);
  const list = member?.live && member.selection?.model === id ? member.levels : row?.levels || opts.levels;
  const auto = member?.live && member.selection?.model === id ? member.selection.effort : id === opts.model ? opts.effort : "";
  return /* @__PURE__ */ React.createElement("div", { className: "go-choice" }, /* @__PURE__ */ React.createElement("label", null, "\u6A21\u578B", /* @__PURE__ */ React.createElement(
    "select",
    {
      "aria-label": label + " \u6A21\u578B",
      title: row?.label || id,
      value: value.model || "",
      disabled: disabled || !models.length,
      onChange: (e) => change({ ...value, model: e.target.value, effort: "" })
    },
    !member && /* @__PURE__ */ React.createElement("option", { value: "" }, "\u8DDF\u968F\u5DE5\u5177 \xB7 ", titleOf(a, opts.model)),
    member && !value.model && /* @__PURE__ */ React.createElement("option", { value: "", disabled: true }, "\u9009\u62E9\u6A21\u578B"),
    value.model && !row && /* @__PURE__ */ React.createElement("option", { value: value.model, disabled: true }, "\u4E0D\u53EF\u7528 \xB7 ", value.model),
    models.map((x) => /* @__PURE__ */ React.createElement("option", { key: x.id, value: x.id }, x.label))
  )), /* @__PURE__ */ React.createElement("label", null, "\u63A8\u7406\u7B49\u7EA7", /* @__PURE__ */ React.createElement(
    "select",
    {
      "aria-label": label + " \u63A8\u7406\u7B49\u7EA7",
      value: value.effort || "",
      disabled: disabled || !list?.length,
      onChange: (e) => change({ ...value, effort: e.target.value })
    },
    (!member?.live || !value.effort || id !== member.selection.model) && /* @__PURE__ */ React.createElement("option", { value: "" }, !list?.length ? "\u5DE5\u5177\u672A\u63D0\u4F9B" : member?.live ? "\u6CBF\u7528\u5DE5\u5177\u8BBE\u7F6E" : auto ? "\u81EA\u52A8 \xB7 " + levelName(auto) : "\u81EA\u52A8"),
    value.effort && !list?.some((x) => x.id === value.effort) && /* @__PURE__ */ React.createElement("option", { disabled: true, value: value.effort }, levelName(value.effort)),
    list?.map((x) => /* @__PURE__ */ React.createElement("option", { key: x.id, value: x.id }, levels[x.id] || x.label))
  )));
}
function Defaults({ agent, act, waiting, error }) {
  const [draft, set] = useState(agent.defaults), [ok, saved] = useState(false);
  const update = (d) => {
    set(d);
    saved(false);
  };
  const dirty = ["model", "mode", "effort"].some((k) => draft[k] !== agent.defaults[k]);
  return /* @__PURE__ */ React.createElement("section", { className: "go-choicecard glass" }, /* @__PURE__ */ React.createElement("div", { className: "row" }, /* @__PURE__ */ React.createElement("b", { className: "grow" }, "\u65B0\u4F1A\u8BDD\u9ED8\u8BA4\u8BBE\u7F6E"), /* @__PURE__ */ React.createElement(Mode, { id: agent.id, modes: agent.modes, value: draft.mode, change: (mode) => update({ ...draft, mode }) })), /* @__PURE__ */ React.createElement(ModelPicker, { agent, value: draft, change: update, disabled: !!waiting }), /* @__PURE__ */ React.createElement("div", { className: "row wrap" }, /* @__PURE__ */ React.createElement("small", { className: "grow" }, ok && !dirty ? "\u5DF2\u4FDD\u5B58 \xB7 \u4EC5\u7528\u4E8E\u65B0\u4F1A\u8BDD" : agent.modelError || "\u53EA\u5F71\u54CD\u8702\u5DE2\u91CC\u7684\u65B0\u4F1A\u8BDD"), /* @__PURE__ */ React.createElement("button", { className: "chip", disabled: !!waiting || agent.checking, onClick: () => act("models", { agent: agent.id }) }, agent.checking ? "\u68C0\u6D4B\u4E2D\u2026" : "\u5237\u65B0\u6A21\u578B"), /* @__PURE__ */ React.createElement("button", { className: "chip on", disabled: !!waiting || !dirty, onClick: async () => saved(!!await act("defaults", { agent: agent.id, confirm: true, ...draft })) }, "\u4FDD\u5B58\u9ED8\u8BA4\u8BBE\u7F6E")), error && /* @__PURE__ */ React.createElement("p", { className: "error" }, error));
}

// panel.css
var panel_default = '.gohive {\n --ink:#1d222e;--sub:#51596a;--muted:#626977;--blue:#4968bb;--gold:#de941b;--track:#ccd5ea;--soft:#1735720c;--active:#4c6bba19;--glass:#ffffffa6;--paper:#f9faff;--cell:#fff;--net:#839ada35;--rim:#a5b3d250;--line:#2e3c5814;--shade:#1b29471a;--good:#347557;--shadow:0 8px 0 var(--shade),0 1px 2px #0001;--sheet:#e8edf7;\n --sky:radial-gradient(ellipse 84% 103% at 93% 0%,#cfdcfdd9,transparent 77%),radial-gradient(ellipse 95% 85% at 7% 100%,#e7e4f5,transparent 68%),linear-gradient(#ebf1fd,#f7f8fc);\n position:fixed;inset:0;z-index:140;isolation:isolate;display:flex;flex-direction:column;background:var(--sky);color:var(--ink);font:450 14px/1.45 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;text-align:left;overflow:hidden;letter-spacing:.01em;user-select:none;color-scheme:light;\n}\n.gohive[data-palette=dark]{--ink:#e7eaf2;--sub:#c2c7d3;--muted:#a4acba;--blue:#9eb8ff;--gold:#e7ac44;--track:#454c5e;--soft:#dde6ff10;--active:#8faffc2a;--glass:#ffffff12;--paper:#2e3340;--cell:#3b4459;--net:#849bd32e;--rim:#ffffff19;--line:#d3ddfd17;--shade:#11182733;--good:#86ccad;--sheet:#252b37;--sky:radial-gradient(ellipse 84% 103% at 93% 0%,#2d384fcc,transparent 77%),radial-gradient(ellipse 90% 75% at 4% 100%,#262738,transparent 68%),linear-gradient(#1d222b,#1e1e25);color-scheme:dark;}\n@media(prefers-color-scheme:dark){.gohive[data-palette=auto]{--ink:#e7eaf2;--sub:#c2c7d3;--muted:#a4acba;--blue:#9eb8ff;--gold:#e7ac44;--track:#454c5e;--soft:#dde6ff10;--active:#8faffc2a;--glass:#ffffff12;--paper:#2e3340;--cell:#3b4459;--net:#849bd32e;--rim:#ffffff19;--line:#d3ddfd17;--shade:#11182733;--good:#86ccad;--sheet:#252b37;--sky:radial-gradient(ellipse 84% 103% at 93% 0%,#2d384fcc,transparent 77%),radial-gradient(ellipse 90% 75% at 4% 100%,#262738,transparent 68%),linear-gradient(#1d222b,#1e1e25);color-scheme:dark;}}\n.gohive {\n & *,& *:before,& *:after{box-sizing:border-box;min-width:0;scrollbar-width:thin;scrollbar-color:transparent transparent}\n & *.scroll:hover,& dialog:hover{scrollbar-color:var(--rim) transparent}\n & button,& input,& textarea{font:inherit;color:inherit;letter-spacing:inherit;background:none;outline:0;border:none;margin:0;text-align:inherit;box-shadow:none;padding:0;cursor:pointer;border-radius:9px;white-space:normal;transition:background-color .13s,transform .13s}\n & input,& textarea{cursor:text;user-select:text}\n & button:hover:not(:disabled){background-color:var(--soft)}\n & button:active:not(:disabled){scale:.985}\n & button:disabled{cursor:default}\n & button[aria-label]{display:inline-flex;justify-content:center;align-items:center;min-width:26px;min-height:26px}\n & :is(button,input,textarea,[tabindex]):focus-visible{outline:2px solid var(--blue);outline-offset:-2px}\n & small,.small{font-size:12px;color:var(--muted);font-weight:500;line-height:1.5}\n & h1,& h2,& h3,& b,& strong{margin:0;font-weight:650}\n & h1{font-size:26px}\n & h2{font-size:18px;line-height:25px}\n & h3{font-size:15px;color:var(--sub)}\n & p{line-height:1.65;color:var(--sub);margin:10px 0}\n & svg{flex:none}\n & img{pointer-events:none}\n & .row{display:flex;align-items:center;gap:8px}\n & .wrap{flex-wrap:wrap}\n & .full{width:100%}\n & .cut{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n & .grow{flex:1;min-height:0}\n & .line{display:block}\n & .blue{color:var(--blue)}\n & .pre{white-space:pre-wrap;overflow-wrap:anywhere;user-select:text;word-break:break-word}\n & .scroll{overflow:auto;min-height:0;overscroll-behavior:contain}\n & .glass,& .lift{background:var(--glass);border:1px solid #ffffff14;border-radius:20px}\n & .lift{border-radius:30px;box-shadow:var(--shadow);backdrop-filter:blur(20px)}\n & .round{height:44px;width:44px;border-radius:50%;flex-shrink:0}\n & .dot{background:var(--blue);opacity:.66;width:7px;height:7px;border-radius:50%;display:inline-block;flex-shrink:0}\n & .dot.good{background:var(--good);opacity:1}\n & .chip{display:inline-flex;align-items:center;justify-content:center;gap:5px;border-radius:30px;padding:6px 11px;font-size:13px;background:var(--glass);white-space:nowrap;line-height:1.45;min-height:28px}\n & .chip.ink,& .chip.ink:hover:not(:disabled){background:var(--ink);color:var(--paper);font-weight:620}\n & .chip.on,& .chip[aria-pressed=true]{background:var(--active);color:var(--blue);font-weight:640}\n & .chip[disabled]{opacity:.52}\n & .go-av{display:inline-flex;vertical-align:middle;align-items:center;justify-content:center;flex:none;border-radius:30%;background:var(--soft);box-shadow:inset 0 0 0 .5px var(--line);color:var(--sub)}\n & .go-av img{width:78%;height:78%;object-fit:contain}\n & .go-av.bare{background:none;box-shadow:none}\n & .go-av.bare img{width:100%;height:100%}\n & .go-titlebar{height:40px;padding:0 16px 0 96px;flex:none;position:relative;-webkit-app-region:drag;gap:11px;color:var(--sub)}\n & .go-titlebar button{ -webkit-app-region:no-drag}\n & .go-find{position:absolute;left:50%;transform:translateX(-50%);background:var(--glass);height:28px;border-radius:10px;width:min(380px,36vw);padding:0 10px;font-size:13px}\n & .go-find small{font-size:11px;background:var(--paper);padding:0 6px;border-radius:5px}\n & .go-toggle{display:flex;align-items:center;padding:2px;border-radius:10px;background:var(--soft)}\n & .go-toggle button,& .go-exit{font-size:12px;line-height:22px;gap:4px;padding:0 10px;border-radius:8px}\n & .go-toggle button[aria-pressed=true]{background:var(--glass);color:var(--blue);font-weight:650}\n & .go-exit{display:flex!important;padding:0 6px}\n & .go-surface{display:flex;flex:1;min-height:0}\n & main{display:flex;flex-direction:column;position:relative;flex:1;min-height:0;container-type:inline-size}\n & .go-side{width:285px;border-right:1px solid var(--line);padding:4px 10px 0;display:flex;flex-direction:column}\n & .go-side nav{padding-bottom:9px}\n & .go-side nav button{height:36px;gap:12px;padding:0 10px 0 14px;margin-bottom:2px;font-size:14px;color:var(--sub);border-radius:10px}\n & .go-side .selected{color:var(--ink);background:var(--active);font-weight:650;box-shadow:inset 0 0 0 .6px #647ed427}\n & .go-tools{padding:10px 0;border-block:1px solid var(--line);gap:5px}\n & .go-tools .chip{font-size:12px;min-height:27px;padding:3px 7px;gap:3px;background-color:transparent;border:1px solid var(--line)}\n & .go-tools .chip.ink{background:var(--ink)}\n & .go-recent{height:44px;color:var(--sub);font-size:12px;padding:0 0 0 10px;gap:5px}\n & .go-filters{gap:4px;margin-bottom:8px}\n & .go-filters .chip{padding:4px 8px;font-size:12px;min-height:27px}\n & .go-side .scroll small.line{margin:19px 10px 4px;font-weight:630}\n & .go-recentrow{height:44px;font-size:15px;padding:0 10px;border-radius:13px}\n & .go-foot{border-top:1px solid var(--line);gap:15px;padding:12px 1px 14px 19px;font-size:12px}\n & .go-foot small{font-size:11px}\n & .go-overview{flex:1;width:100%;max-width:1760px;margin:auto;display:grid;grid-template-columns:clamp(256px,22cqw,340px) minmax(0,1fr) clamp(280px,24cqw,400px);gap:28px;padding:18px 28px 0;min-height:0}\n & .go-groups,& .go-news,& .go-center{display:flex;flex-direction:column;min-height:0;position:relative}\n & .go-heading{height:65px;flex:none}\n & .go-heading small{display:block;color:var(--sub);font-size:12.5px}\n & .go-label{height:28px;line-height:28px;margin-bottom:8px;flex:none}\n & .go-label small{font-weight:650}\n & .go-news{padding-top:65px}\n & .go-group{display:block;padding:12px 13px;margin-bottom:10px;width:100%;border-radius:20px}\n & button.glass:hover:not(:disabled),& button.lift:hover:not(:disabled){background:var(--paper)}\n & .go-meter{display:flex;height:4px;margin:9px 0 10px;gap:3px}\n & .go-meter span{border-radius:4px;flex:1;overflow:hidden;background:var(--track)}\n & .go-meter i{display:block;height:100%;background:var(--gold)}\n & .go-meter [data-kind=doing] i{background:linear-gradient(90deg,#eec477,var(--gold))}\n & .go-meter [data-kind=need] i{background:var(--blue)}\n & .go-seat{height:23px;font-size:13px;gap:8px}\n & .go-seat span.cut{color:var(--sub);font-size:12px}\n & .go-last{font-size:12px;color:var(--sub);margin-top:9px;line-height:17px}\n & .go-add{display:flex;width:100%;justify-content:center;align-items:center;border:1px solid var(--line);color:var(--blue);font-weight:650;height:44px;gap:6px;border-radius:30px;margin:10px 0}\n & .go-trial,& .go-empty{padding:12px;font-size:13px;display:block;text-align:center;width:100%;color:var(--sub)}\n & .go-event{display:flex;align-items:center;gap:2px;width:100%;height:36px}\n & .go-event>.cut{margin:0 10px;line-height:22px}\n & .go-event small{font-size:11px;white-space:nowrap}\n & .go-event svg{color:var(--sub)}\n & .go-map{position:relative;flex:1;isolation:isolate;overflow:hidden}\n & .go-net{position:absolute;inset:0;pointer-events:none}\n & .go-cell,& .go-device{position:absolute;transform:translate(-50%,-50%);display:flex;justify-content:center;align-items:center;border-radius:50%}\n & .go-cell{filter:drop-shadow(0 4px 12px #d9972a24)}\n & .go-cell .go-av{position:relative}\n & .go-cell.hot{filter:drop-shadow(0 0 18px #e4972e66)}\n & .go-cell:hover:not(:disabled){scale:1.065;z-index:2;background:none}\n & .go-cell sup{position:absolute;background:var(--blue);color:var(--paper);width:15px;height:15px;font-weight:700;border-radius:50%;right:0;top:2px;font-size:10px;border:1px solid var(--glass)}\n & .go-device{color:var(--sub);background:var(--glass);border-radius:20px;border:1px solid var(--line);font-size:12px;padding:3px 8px;gap:4px;white-space:nowrap;font-weight:650;line-height:17px}\n & .go-device:hover:not(:disabled){background:var(--paper)}\n & .go-device strong,& .go-note strong{color:var(--gold)}\n & .go-device .dot{height:6px;width:6px}\n & .go-timeline{padding:8px 13px 10px;margin:8px 0 22px;flex:none}\n & .go-timeline .row{height:28px}\n & .go-timeline small{font-weight:600}\n & .go-bars{display:flex;align-items:flex-end;gap:2px;height:30px;cursor:ew-resize;touch-action:none;position:relative}\n & .go-bars i{flex:1;border-radius:2px;pointer-events:none}\n & .go-bars em{position:absolute;bottom:0;width:2px;height:25px;border-radius:2px;background:var(--blue)}\n & .go-float{position:absolute;bottom:22px;left:0;right:0;padding:16px;background:var(--paper);box-shadow:var(--shadow);z-index:4;max-height:82%;overflow:auto}\n & .go-float .row+.row{margin-top:12px}\n & .go-inset{background:var(--soft);padding:10px;border-radius:14px;margin:9px 0;white-space:pre-wrap;overflow-wrap:anywhere;font-size:13px}\n & .go-inset .row{margin-top:7px}\n & .pulse{animation:go-link 1.6s infinite linear}\n\n & .go-room{display:grid;grid-template-columns:minmax(0,1fr) 360px;gap:32px;padding:6px 16px 10px 28px;min-height:0;flex:1}\n & .go-chat{display:flex;flex-direction:column;min-height:0;width:100%;max-width:870px;margin:0 auto;position:relative}\n & .go-chat header{height:52px;gap:9px;flex:none;padding-right:12px}\n & .go-name{padding:5px 15px;text-align:left;max-width:calc(100% - 57px)}\n & .go-name b{display:block;font-size:16px}\n & .go-name small{display:block;font-size:12px;color:var(--sub)}\n & .go-log{margin:6px -3px 0;padding:0 8px 12px;mask-image:linear-gradient(transparent,#000 12px,#000 calc(100% - 8px),transparent)}\n & .go-note{text-align:center;font-size:12px;color:var(--sub);margin:11px 0 5px}\n & .go-note button{display:inline-flex;align-items:center;gap:5px;max-width:100%;overflow-wrap:anywhere}\n & .go-note .row{justify-content:center;gap:6px;margin:5px 0 12px}\n & .go-note .chip{font-size:12px;background:var(--soft);font-weight:580;padding:3px 7px;min-height:26px}\n & .go-speech{display:flex;flex-direction:column;align-items:flex-start;gap:7px;margin-top:14px}\n & .go-speech .row{gap:8px}\n & .go-speech small{font-size:11px}\n & .go-bubble{max-width:95%;background:var(--glass);padding:10px 13px;border-radius:4px 20px 20px 20px;font-size:14px;line-height:1.55}\n & .go-speech.mine{align-items:flex-end;margin-bottom:15px}\n & .mine .go-bubble{background:var(--active);border-radius:20px 5px 20px 20px}\n & .go-quote{border-left:2px solid var(--track);padding-left:7px;color:var(--sub);font-size:12px;margin-bottom:6px}\n & .mention{display:inline-flex;align-items:center;gap:4px;color:var(--blue);background:var(--active);border-radius:7px;padding:0 6px;margin-right:6px;font-weight:650}\n & .go-original{display:flex;align-items:center;gap:4px;font-size:11px;color:var(--sub);margin-top:4px}\n & .go-dock{position:relative;display:grid;gap:11px;padding-top:6px}\n & .go-doing{font-size:12px}\n & .go-doing button{padding:6px 10px;gap:10px}\n & .go-doing .go-av{border-radius:50%;box-shadow:0 0 0 1px var(--gold)}\n & .go-doing+button.round{height:36px;width:36px}\n & .go-compose{min-height:54px;padding:6px 6px 6px 17px}\n & .go-compose textarea{flex:1;resize:vertical;padding:6px 0;max-height:25vh}\n & .go-compose .round{height:40px;width:40px;border:1px solid var(--line);color:var(--sub)}\n & .go-compose .round:disabled{opacity:.5}\n & .go-placeholder{color:var(--muted);height:36px}\n & .go-to{font-weight:600;color:var(--blue)}\n & .go-menu{position:absolute;bottom:64px;z-index:4;background:var(--paper);border-radius:16px;padding:7px}\n & .go-menu button{padding:8px 15px;width:100%}\n & .go-replay{font-size:12px;padding:0 5px}\n & .go-boardcol{display:flex;flex-direction:column;align-items:flex-end;gap:14px;padding:4px 16px 0;min-height:0}\n & .go-members{display:flex;align-items:center;min-height:44px;padding:5px 8px 5px 15px}\n & .go-members .go-av{margin-left:-8px;border:1px solid var(--glass)}\n & .go-board{width:100%;padding:9px 14px 5px;border-radius:20px}\n & .go-board>.row{height:24px;gap:6px}\n & .go-board>.go-meter{margin:5px 0 16px}\n & .go-task>button{height:34px;gap:9px}\n & .go-task>button small{max-width:38%}\n & .go-taskbody{padding:2px 0 7px 23px;overflow-wrap:anywhere;font-size:13px}\n & .go-taskbody .pre{margin:6px 0}\n & .go-status{height:16px;width:16px;flex:none;display:inline-grid;place-items:center;border-radius:50%;border:1.6px dashed var(--muted);color:var(--gold);font-weight:650;font-size:12px}\n & .go-status.done{border:1.7px solid var(--gold)}\n & .go-status.doing{border:1.6px solid var(--rim);border-top-color:var(--gold);border-right-color:var(--gold)}\n & .go-status.need{color:var(--blue);border:1.6px solid currentColor}\n & .strike{text-decoration:line-through;color:var(--muted)}\n & .go-steps{display:flex;gap:5px;flex-wrap:wrap;margin:5px 0}\n & .go-steps span{background:var(--active);border-radius:14px;padding:2px 8px;font-size:12px;font-weight:650;color:var(--sub)}\n & .go-steps .past{background:none;box-shadow:inset 0 0 0 1px var(--rim);text-decoration:line-through}\n & .go-steps .active{background:var(--gold);color:#fff}\n & .go-addtask{height:34px;gap:9px;width:100%;color:var(--sub);font-size:13px}\n & .go-extra{margin:60px auto 0;padding:0 16px 36px;max-width:720px;width:100%}\n & .go-extra>.glass{padding:12px 16px;margin:20px -6px}\n & .go-info{padding:13px 6px;gap:13px;font-size:15px}\n & .go-extra .go-info small{margin-top:3px}\n & .go-dialog{position:fixed;inset:0;margin:auto;padding:0 22px 21px;width:min(452px,calc(100vw - 28px));max-width:98%;max-height:calc(100dvh - 56px);overflow:auto;background:var(--sheet);border:none;border-radius:27px;color:var(--ink);box-shadow:0 20px 90px #14245133;overscroll-behavior:contain}\n & .go-dialog::backdrop{background:#16234558;backdrop-filter:blur(4px)}\n & .go-dialogtop{min-height:61px;background:var(--sheet);position:sticky;top:0;z-index:2}\n & .go-dialogtop button{background:var(--soft);border-radius:50%}\n & .go-form{display:flex;flex-direction:column;gap:10px}\n & .go-form>textarea,& input{background:var(--glass);border-radius:17px;padding:14px 15px;width:100%;font-size:15px;resize:vertical;min-height:50px}\n & .go-form>textarea{min-height:94px;max-height:175px}\n & .go-form h3{margin:4px 3px 0;font-size:14px}\n & .go-form h3 small{margin-left:4px}\n & .go-form .chip{font-weight:600;padding:6px 10px;gap:7px}\n & .go-modes{display:grid;grid-template-columns:1fr 1fr;gap:10px}\n & .go-modes button{display:flex;flex-direction:column;align-items:flex-start;background:var(--glass);border-radius:14px;padding:9px 11px;border:1px solid transparent}\n & .go-modes button[aria-pressed=true]{border-color:var(--blue);background:var(--active);color:var(--blue)}\n & .go-modes button span{font-size:12px;color:var(--sub);margin-top:2px}\n & .go-modes button b{margin-top:5px}\n & .go-modes button svg{opacity:.58}\n & .go-modes button[aria-pressed=true] svg{opacity:1}\n & .go-modeslist{padding:3px 12px;border-radius:16px}\n & .go-modeslist .row{height:40px}\n & .go-modeslist .row+.row{border-top:1px solid var(--line)}\n & .go-modeslist .chip{font-size:12px;color:var(--sub);background:var(--soft);padding:4px 10px}\n & .go-form .go-bottom{margin:0 -4px -12px;padding:10px 4px 7px;position:sticky;bottom:-13px;z-index:1;background:var(--sheet);border-top:1px solid var(--line)}\n & .go-form .go-bottom .chip{white-space:normal}\n & .go-news .scroll{padding-bottom:115px}\n & .go-chat .round,& .go-task .go-status,& .go-toggle button,& .go-name,& .go-chip,& .chip,& .go-add,& .go-members,& .go-device,& .go-compose{corner-shape:round}\n & .go-dialog{scroll-padding:66px 0 78px}\n & .go-action{background:var(--ink);color:var(--paper);padding:10px 20px;border-radius:30px;font-weight:620}\n & .go-action:hover:not(:disabled){background:var(--blue);color:var(--paper)}\n & .go-action:disabled{opacity:.33}\n & .go-confirm{max-height:28vh;overflow:auto;padding:16px}\n & .go-results{margin-top:12px}\n & .go-results button{padding:12px 9px}\n & .go-results:not(:empty)+.go-none{display:none}\n & .go-loader{display:grid;justify-items:center;gap:15px;margin:auto}\n & .go-error{position:absolute;left:50%;top:50px;transform:translateX(-50%);padding:12px 18px;background:var(--paper);border-radius:16px;box-shadow:var(--shadow);width:max-content;max-width:88%;z-index:5;overflow-wrap:anywhere}\n & .error,& .go-error{color:#c45240}\n}\n@keyframes go-link{to{stroke-dashoffset:-52}}\n@media(prefers-reduced-motion:reduce){.gohive .pulse{animation:none}}\n@media(max-height:875px){\n .gohive .go-dialog .go-form{gap:8px}\n .gohive .go-dialog .go-dialogtop{min-height:52px}\n .gohive .go-dialog .go-modes button{padding:7px 10px}\n .gohive .go-dialog .go-modeslist .row{height:36px}\n .gohive .go-dialog .go-form>textarea{min-height:80px;line-height:1.35;padding:11px 13px}\n .gohive .go-dialog .go-form .go-modes button svg{height:47px}\n}\n@media(max-width:1190px){.gohive .go-side{width:234px}}\n@media(max-width:980px){.gohive .go-side{width:217px}.gohive .go-titlebar{padding-left:86px}.gohive .go-filters{gap:2px}.gohive .go-filters .chip{font-size:11px;padding-inline:6px}}\n@media(max-width:810px){.gohive .go-side{position:absolute;z-index:10;left:0;top:40px;bottom:0;width:265px;background:var(--sheet);box-shadow:0 14px 40px var(--shade)}}\n@media(max-width:695px){.gohive .go-find{position:static;transform:none;width:auto}.gohive .go-find small,.gohive .go-find span{display:none}.gohive .go-titlebar{gap:3px;padding-right:5px}}\n@container(max-width:885px){\n .gohive .go-overview{grid-template-columns:clamp(198px,26cqw,245px) 1fr clamp(185px,26cqw,255px);padding:14px 16px 0;gap:16px}\n .gohive .go-room{grid-template-columns:minmax(0,1fr) 280px;gap:15px;padding-inline:14px}\n .gohive .go-boardcol{padding-inline:0}\n}\n@container(max-width:683px){\n .gohive .go-overview{display:flex;flex-direction:column;overflow:auto;padding-top:12px}\n .gohive .go-heading{position:absolute;top:12px;left:15px}\n .gohive .go-center{order:-1;height:410px;flex:none;margin-top:38px}\n .gohive .go-map{min-height:270px}\n .gohive .go-groups,.gohive .go-news{position:static;padding:0;flex:none}\n .gohive .go-timeline{margin-bottom:0}\n .gohive .go-room{display:flex;flex-direction:column;gap:10px}\n .gohive .go-chat{flex:1}\n .gohive .go-boardcol{max-height:31%;flex:none}\n .gohive .go-members{position:absolute;top:8px;right:15px}\n .gohive .go-chat header{margin-right:95px}\n .gohive .go-board{border-radius:16px}\n .gohive .go-replay{flex-wrap:wrap}\n .gohive .go-replay small{display:none}\n}\n.gohive {\n & select{color:var(--ink);font:inherit;font-size:13px;border-radius:9px;padding:5px 7px;border:1px solid var(--rim);background:var(--paper);max-width:100%}\n & .go-trust{margin:18px 0;cursor:pointer}\n & .go-trust input[type=checkbox]{width:17px;height:17px;min-height:0;accent-color:var(--blue);cursor:pointer;padding:0;appearance:auto}\n & .go-path{font-size:13px;border-radius:12px;padding:10px 12px;min-height:40px}\n & .go-pair textarea{width:100%;padding:10px;resize:none;word-break:break-all;background:var(--soft);border-radius:10px;margin:10px 0}\n & .go-pair svg{display:block;max-width:100%;margin:16px auto}\n & .go-files .chip{max-width:100%;display:block}\n & .go-files input[hidden]{display:none}\n & .go-dock .go-files{max-height:90px;overflow:auto}\n & .go-extra .chip:disabled{opacity:.55}\n & .go-device{max-width:175px;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}\n}\n.gohive .go-summary{margin:15px 0;padding:12px 15px;overflow:auto;max-height:32vh;overflow-wrap:anywhere;user-select:text}\n.gohive .go-defaults{margin:14px 0}\n.gohive .go-defaults summary{cursor:pointer;color:var(--blue)}\n.gohive .go-defaults>*{display:block;margin-top:8px}\n.gohive .go-defaults .row{display:flex}\n.gohive .go-status.failed{color:#cf4942;border:1px solid currentColor}\n.gohive {\n & .go-dialog:has(.go-choice){width:min(534px,calc(100vw - 28px))}\n & .go-choicebox{flex:1 0 100%}\n & .go-choicecard{padding:13px 14px;border-radius:15px;margin:10px 0}\n & .go-choices .go-choicecard{margin:0 0 8px}\n & .go-choice{display:grid;grid-template-columns:minmax(0,1fr) minmax(114px,30%);gap:10px;margin:9px 0}\n & .go-choice label{color:var(--sub);font-size:12px;display:flex;gap:4px;flex-direction:column}\n & .go-choice select{width:100%;min-height:35px;cursor:pointer;padding-inline:9px;text-overflow:ellipsis}\n & .go-choice select:disabled{cursor:default;opacity:.68}\n & .go-choice select:focus-visible,& .go-choicecard select:focus-visible{outline:2px solid var(--blue);outline-offset:1px}\n & .go-modelstamp{color:var(--blue);font-size:13px;max-width:57%;border-radius:8px;background:var(--active);padding:4px 9px}\n & .go-speech .go-modelstamp{font-size:11px;padding:2px 5px;max-width:49%}\n & .go-blank{display:grid;justify-items:center;align-content:center;gap:9px;min-height:190px;color:var(--sub);text-align:center}\n & .go-members.go-roster{width:100%;padding:8px 13px;display:block;border-radius:17px;max-height:27%;flex-shrink:0;overflow:auto;text-align:left}\n & .go-roster>.row{font-size:12px;gap:6px;min-height:28px}\n & .go-roster>.row>span.cut{flex:none}\n & .go-roster .go-av{margin:0}\n & .go-roster small{font-size:11px;text-align:right;color:var(--blue)}\n & .go-info:has(.go-choicebox){border-top:1px solid var(--line);gap:7px}\n & .go-form .go-path{font-size:14px}\n & .go-choicecard .chip{font-size:12px}\n}\n@container(max-width:683px){\n .gohive .go-members.go-roster{display:flex;position:static;max-height:46px;gap:16px;overflow-x:auto}\n .gohive .go-members.go-roster>.row{flex:none;max-width:235px}\n .gohive .go-room:has(.go-roster) header{margin-right:0}\n .gohive .go-boardcol:has(.go-roster){gap:8px;max-height:36%}\n .gohive .go-extra .go-info{flex-wrap:wrap;gap:6px}\n .gohive .go-extra .go-modelstamp{order:5;max-width:100%;flex:1 0 90%}\n}\n@media(max-width:435px){\n .gohive .go-choice{grid-template-columns:1fr}\n .gohive .go-dialog{padding-inline:14px}\n}\n';

// geometry.js
var clamp = (a, n, b) => Math.max(a, Math.min(n, b));
var positions = [[[0.5, 0.44]], [[0.3, 0.74], [0.64, 0.26]]];
var comb = [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 1], [2, 0], [1, -1], [0, -1], [2, -1], [-1, 0]];
var corners = (x, y, r) => Array.from({ length: 6 }, (_, k) => [x + r * Math.sin(Math.PI * k / 3), y - r * Math.cos(Math.PI * k / 3)]);
var mid = (a, b, t = 0.5) => a.map((x, i) => x * (1 - t) + b[i] * t);
var curve = (a, closed) => a.map((p, i) => {
  if (!closed && !i) return "M" + p;
  if (!closed && i === a.length - 1) return "L" + p;
  const t = closed ? 0.28 : 0.42;
  return (i ? "L" : "M") + mid(p, a[(i + a.length - 1) % a.length], t) + " Q" + p + " " + mid(p, a[(i + 1) % a.length], t);
}).join(" ") + (closed ? "Z" : "");
function connect(points, groups, r) {
  if (groups.length < 2) return "";
  const graph = /* @__PURE__ */ new Map();
  const key = (p) => p.map(Math.round).join(",");
  const node = (p) => {
    if (!graph.has(key(p))) graph.set(key(p), { p, edges: /* @__PURE__ */ new Set() });
    return graph.get(key(p));
  };
  for (const { x, y } of points) {
    const six = corners(x, y, r).map(node);
    six.forEach((a, k) => {
      const b = six[(k + 1) % 6];
      a.edges.add(b);
      b.edges.add(a);
    });
  }
  const edge = (g) => g.cells.flatMap(({ x, y }) => corners(x, y, r).map(node));
  const queue = edge(groups[0]), end = new Set(edge(groups[1]));
  queue.forEach((q) => q.seen = true);
  for (const a of queue) {
    if (end.has(a)) {
      const path = [];
      for (let t = a; t; t = t.prev) path.unshift(t.p);
      return curve(path, false);
    }
    for (const b of a.edges) if (!b.seen) {
      const [x, y] = mid(a.p, b.p);
      if (groups.some((g) => Math.abs(g.x - x) < 48 && Math.abs(g.y - y) < 12)) continue;
      b.prev = a;
      b.seen = true;
      queue.push(b);
    }
  }
  return "";
}
function layout(w, h, devices) {
  const r = Math.min(devices.length > 2 ? Math.max(10, Math.min(w, h) / (6 * Math.sqrt(devices.length))) : Infinity, clamp(22, Math.min(w / 15.2, h / 10), 50), Math.max(12, Math.min(w / 8, h / 15)));
  const dx = Math.sqrt(3) * r, dy = r * 1.5, all = [];
  for (let j = -1; j <= h / dy + 1; j++) for (let i = -1; i <= w / dx + 1; i++) all.push({ x: (i + Math.abs(j % 2) * 0.5) * dx, y: j * dy });
  const taken = [];
  const groups = devices.map((dev, i) => {
    const angle = 2 * Math.PI * i / devices.length;
    const [a, b] = positions[devices.length - 1]?.[i] || [0.5 + 0.48 * Math.cos(angle), 0.5 + 0.48 * Math.sin(angle)];
    const offsets = comb.slice(0, dev.cells.length).map(([q, t]) => ({ x: dx * (q + t / 2), y: dy * t }));
    const avg = (k) => offsets.reduce((s, p) => s + p[k], 0) / offsets.length;
    const tx = (0.5 + (a - 0.5) * 0.62) * w - avg("x"), ty = (0.5 + (b - 0.5) * 0.62) * h - avg("y");
    const dist = (p) => Math.hypot(p.x - tx, p.y - ty);
    const inside = ({ x, y }) => x > r + 3 && x < w - r - 3 && y > r && y < h - r - 30;
    const free = ({ x, y }) => taken.every((p) => Math.hypot(x - p.x, y - p.y) > r * 2.6 && (Math.abs(y - p.y) > r * 2.5 || Math.abs(x - p.x) > r * 3));
    const order = [...all].sort((a2, b2) => dist(a2) - dist(b2));
    const cellsAt = (p) => offsets.map((t) => ({ x: p.x + t.x, y: p.y + t.y }));
    const pick = order.find((p) => cellsAt(p).every((t) => inside(t) && free(t))) || order.find((p) => cellsAt(p).every(inside)) || order[0];
    const cells = cellsAt(pick);
    taken.push(...cells);
    const low = Math.max(...cells.map((c) => c.y)), lower = cells.filter((c) => c.y === low);
    return { cells, x: clamp(66, lower.reduce((s, p) => s + p.x, 0) / lower.length, w - 66), y: low + r + 14 };
  });
  const ghosts = [];
  for (const { x, y } of all) {
    const d = Math.min(...taken.map((c) => Math.hypot(c.x - x, c.y - y)));
    if (d > 1 && d < 6 * r) ghosts.push({ x, y, fade: (1 - d / (6 * r)) * clamp(0, (y + 6) / 60, 1) * clamp(0, (h + 4 - y) / 60, 1) });
  }
  return { r, groups, ghosts, link: groups.slice(1).map((g) => connect(all, [groups[0], g], r)).join(" "), unit: curve(corners(0, 0, 21.5), true), hex: curve(corners(0, 0, r * 0.94), true) };
}

// panel.jsx
var { useEffect, useLayoutEffect, useMemo: useMemo2, useRef: useRef2, useState: useState2 } = React2;
var paths = {
  hive: "M9 9 12 7l3 2v4l-3 2-3-2zM12 15v2H6m6 0h6M12 7V5M6 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0m16 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0M14 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0M9 10 6 8m0-1a2 2 0 1 1-4 0 2 2 0 1 1 4 0m9 3 3-2m4-1a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
  chat: "M3 4h14v11H7l-4 4zM17 9h5v12l-4-4h-7v-2",
  device: "M4 16V5h16v11M2 17h20v2H2zm8-9h4",
  agent: "M2 10h5v5H2zm13-7h6v6h-6zm0 12h6v6h-6zM7 12h4m4-6h-4v12h4",
  user: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M16 11a4 4 0 1 1-8 0 4 4 0 1 1 8 0M5 19q7-8 14 0",
  panel: "M3 4h18v16H3zm14 0v16",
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
function I({ k, size = 17 }) {
  return /* @__PURE__ */ React2.createElement("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: k === "dots" ? 3 : 1.75, strokeLinejoin: "round", strokeLinecap: "round", "aria-hidden": "true" }, /* @__PURE__ */ React2.createElement("path", { d: paths[k] }));
}
function Btn({ k, title, size, ...rest }) {
  return /* @__PURE__ */ React2.createElement("button", { "aria-label": title, title, ...rest }, /* @__PURE__ */ React2.createElement(I, { k, size }));
}
function A({ id, size = 19, plain = false }) {
  const [abbr, tone] = { dsh: ["D", "#2458c6"], codex: ["C", "#157466"], claude: ["Cl", "#ae532e"], agy: ["A", "#6949ba"], pi: ["\u03C0", "#1c6283"], workbuddy: ["W", "#9b5618"] }[aid(id)] || [];
  return /* @__PURE__ */ React2.createElement("span", { "aria-hidden": "true", className: "go-av" + (plain ? " bare" : ""), style: { width: size, height: size, background: tone, color: abbr ? "white" : void 0, fontSize: size * 0.55, fontWeight: 700 } }, abbr || /* @__PURE__ */ React2.createElement(I, { k: "user", size: size * 0.86 }));
}
var useBox = () => {
  const ref = useRef2(null), [box, set] = useState2({ width: 345, height: 630 });
  useLayoutEffect(() => {
    const ro = new ResizeObserver(([entry]) => set(entry.contentRect));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, box];
};
function Meter({ tasks }) {
  if (!tasks.length) return null;
  return /* @__PURE__ */ React2.createElement("div", { className: "go-meter" }, tasks.map((t) => /* @__PURE__ */ React2.createElement("span", { key: t.id, "data-kind": t.state }, /* @__PURE__ */ React2.createElement("i", { style: { width: (t.state === "done" || t.state === "need" ? 100 : t.state === "doing" ? Math.max(10, 100 * (t.step || 0) / (t.steps?.length || 1)) : 0) + "%" } }))));
}
function StepList({ t }) {
  return /* @__PURE__ */ React2.createElement("div", { className: "go-steps" }, t.steps?.map((s, i) => /* @__PURE__ */ React2.createElement("span", { key: i, className: i < t.step ? "past" : i === (t.step || 0) && t.state === "doing" ? "active" : "" }, s)));
}
function Events({ rows, enter, now }) {
  return rows.map((e) => /* @__PURE__ */ React2.createElement("button", { className: "go-event", key: e.room + e.id, onClick: () => enter(e.room), title: e.message }, /* @__PURE__ */ React2.createElement(A, { id: e.by }), !!e.to?.length && e.to[0] !== "you" && /* @__PURE__ */ React2.createElement(React2.Fragment, null, /* @__PURE__ */ React2.createElement(I, { k: "right", size: 12 }), /* @__PURE__ */ React2.createElement(A, { id: e.to[0] })), /* @__PURE__ */ React2.createElement("span", { className: "cut grow" }, e.message), /* @__PURE__ */ React2.createElement("small", null, ago(e.time, now))));
}
function Timeline({ events, now, head, setHead }) {
  const counts = Array(44).fill(0);
  for (const e of events) {
    const i = Math.min(43, Math.floor(44 * (1 - (now - e.time) / 36e5)));
    if (i >= 0) counts[i]++;
  }
  const active = useRef2(false);
  useEffect(() => {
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
  return /* @__PURE__ */ React2.createElement("div", { className: "go-timeline glass" }, /* @__PURE__ */ React2.createElement("div", { className: "row" }, /* @__PURE__ */ React2.createElement("b", null, "\u6700\u8FD1 1 \u5C0F\u65F6"), /* @__PURE__ */ React2.createElement("span", { className: "grow" }), head ? /* @__PURE__ */ React2.createElement("button", { className: "chip on", onClick: () => setHead(0) }, ago(head, now), " \xB7 \u56DE\u5230\u73B0\u5728") : /* @__PURE__ */ React2.createElement("small", null, counts.reduce((a, b) => a + b, 0), " \u6761\u52A8\u6001")), /* @__PURE__ */ React2.createElement(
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
    counts.map((v, i) => /* @__PURE__ */ React2.createElement("i", { key: i, style: { height: v ? Math.min(26, 5 + v * 5) : 3, background: v ? "var(--gold)" : "var(--track)", opacity: head && i / 44 > 1 - (now - head) / 36e5 ? 0.22 : i === 43 ? 1 : 0.59 } })),
    head > 0 && /* @__PURE__ */ React2.createElement("em", { style: { left: (1 - (now - head) / 36e5) * 100 + "%" } })
  ));
}
function Honey({ devices, rows, allEvents, rooms, enter, now, head, setHead, newGroup }) {
  const [ref, { width: w, height: h }] = useBox();
  const [pick, setPick] = useState2(null);
  const geometryKey = devices.map((d) => d.cells.length).join(",");
  const model = useMemo2(() => layout(w, h, devices), [w, h, geometryKey]);
  const selected = pick ? devices[pick.d]?.cells[pick.i] : null;
  const device = pick && devices[pick.d];
  const related = selected?.room ? rooms.find((r) => r.id === selected.room) : null;
  const target = selected?.catalogId || selected?.agent;
  const close = () => setPick(null);
  return /* @__PURE__ */ React2.createElement("div", { className: "go-center" }, /* @__PURE__ */ React2.createElement("div", { ref, className: "go-map", onClick: close }, /* @__PURE__ */ React2.createElement("svg", { width: "100%", height: "100%", className: "go-net", "aria-hidden": "true" }, model.ghosts.map((g, i) => /* @__PURE__ */ React2.createElement("path", { key: i, d: model.hex, transform: "translate(" + g.x + " " + g.y + ")", opacity: g.fade, fill: "none", stroke: "var(--net)", strokeWidth: ".85" })), model.link && /* @__PURE__ */ React2.createElement("path", { d: model.link, stroke: "var(--blue)", opacity: ".23", strokeWidth: "2.2", fill: "none" }), model.link && head > 0 && /* @__PURE__ */ React2.createElement("path", { d: model.link, stroke: "var(--gold)", strokeWidth: "2.25", fill: "none", strokeDasharray: "3 10", strokeLinecap: "round", className: "pulse" })), model.groups.map(({ cells, x, y }, d) => {
    const dev = devices[d], n = dev.cells.filter((c) => c.busy).length;
    return /* @__PURE__ */ React2.createElement(React2.Fragment, { key: d }, cells.map(({ x: x2, y: y2 }, i) => {
      const c = dev.cells[i], r = model.r, hot = c.busy, task = c.task, is = pick && pick.d === d && pick.i === i, progress = task?.step / (task?.steps?.length || 1) || 0;
      const title = name(c.agent) + " \xB7 " + dev.label + (task ? " \xB7 " + task.title : "");
      return /* @__PURE__ */ React2.createElement(
        "button",
        {
          key: i,
          className: "go-cell" + (hot ? " hot" : "") + (is ? " picked" : ""),
          "aria-label": title,
          title,
          onClick: (e) => {
            e.stopPropagation();
            setPick(is ? null : { d, i });
          },
          style: { left: x2, top: y2, width: 2 * r, height: 2 * r, opacity: selected && !is ? 0.51 : 1 }
        },
        /* @__PURE__ */ React2.createElement("svg", { className: "go-net", viewBox: "-23 -23 46 46" }, /* @__PURE__ */ React2.createElement("path", { d: model.unit, fill: "var(--cell)", stroke: is ? "var(--blue)" : "var(--rim)", strokeWidth: is ? 2 : 1 }), task && /* @__PURE__ */ React2.createElement(React2.Fragment, null, /* @__PURE__ */ React2.createElement("path", { d: model.unit, fill: "var(--gold)", opacity: ".25", style: { clipPath: "inset(" + (90 - progress * 80) + "% 0 0)" } }), /* @__PURE__ */ React2.createElement("path", { d: model.unit, fill: "none", stroke: "var(--gold)", strokeWidth: "1.8", pathLength: 100, strokeDasharray: "24 76" }))),
        /* @__PURE__ */ React2.createElement(A, { id: c.agent, size: r * 0.96, plain: true }),
        c.waiting && /* @__PURE__ */ React2.createElement("sup", null, "?")
      );
    }), /* @__PURE__ */ React2.createElement("button", { className: "go-device", style: { left: x, top: y }, onClick: (e) => {
      e.stopPropagation();
      setPick({ d });
    } }, /* @__PURE__ */ React2.createElement(I, { k: "device", size: 14 }), dev.label, n > 0 && /* @__PURE__ */ React2.createElement(React2.Fragment, null, /* @__PURE__ */ React2.createElement("strong", null, n, " \u5728\u5FD9"), /* @__PURE__ */ React2.createElement("i", { className: "dot" }))));
  })), allEvents.length > 0 && /* @__PURE__ */ React2.createElement(Timeline, { ...{ events: allEvents, now, head, setHead } }), device && /* @__PURE__ */ React2.createElement("div", { className: "go-float glass" }, /* @__PURE__ */ React2.createElement("div", { className: "row" }, selected ? /* @__PURE__ */ React2.createElement(A, { id: target, size: 36 }) : /* @__PURE__ */ React2.createElement(I, { k: "device", size: 24 }), /* @__PURE__ */ React2.createElement("div", { className: "grow" }, /* @__PURE__ */ React2.createElement("b", null, selected ? name(target) : device.label), /* @__PURE__ */ React2.createElement("small", { className: "line" }, selected ? device.label + " \xB7 " + (selected.waiting ? "\u7B49\u4F60\u51B3\u5B9A" : selected.busy ? "\u5728\u5FD9" : "\u7A7A\u95F2") : device.cells.filter((c) => c.agent !== "you").length + " \u4E2A Agent")), related ? /* @__PURE__ */ React2.createElement("button", { className: "chip on", onClick: () => enter(related.id) }, "\u8FDB\u5165\u5BF9\u8BDD ", /* @__PURE__ */ React2.createElement(I, { k: "right", size: 12 })) : target !== "you" && /* @__PURE__ */ React2.createElement("button", { className: "chip", onClick: () => newGroup(target) }, "\u62C9\u4E00\u4E2A\u7FA4"), /* @__PURE__ */ React2.createElement(Btn, { k: "cross", title: "\u5173\u95ED\u8BE6\u60C5", onClick: close })), selected?.task && /* @__PURE__ */ React2.createElement("div", { className: "go-inset" }, /* @__PURE__ */ React2.createElement("b", null, selected.task.title), /* @__PURE__ */ React2.createElement(StepList, { t: selected.task })), selected?.doing && /* @__PURE__ */ React2.createElement("p", null, selected.doing), !selected && /* @__PURE__ */ React2.createElement("div", { className: "row wrap" }, device.cells.map((c, i) => /* @__PURE__ */ React2.createElement("button", { key: i, className: "chip", onClick: () => setPick({ d: pick.d, i }) }, /* @__PURE__ */ React2.createElement(A, { id: c.agent }), name(c.agent)))), /* @__PURE__ */ React2.createElement(Events, { rows: rows.filter((e) => !selected || aid(e.by) === aid(target) || e.to?.includes(aid(target))).slice(0, 3), ...{ enter, now } })));
}
function Overview({ rooms, catalog, example, enter, newGroup, now, simulate }) {
  const [head, setHead] = useState2(0);
  const at = rewind(rooms, head), rows = activity(at), devices = scene(at, catalog, example);
  const cells = devices.flatMap((d) => d.cells).filter((c) => c.agent !== "you");
  const count = cells.filter((c) => c.busy).length;
  return /* @__PURE__ */ React2.createElement("div", { className: "go-overview" }, /* @__PURE__ */ React2.createElement("section", { className: "go-groups" }, /* @__PURE__ */ React2.createElement("div", { className: "go-heading" }, /* @__PURE__ */ React2.createElement("h2", null, "\u8702\u5DE2"), /* @__PURE__ */ React2.createElement("small", null, devices.length, " \u53F0\u8BBE\u5907 \xB7 ", cells.length, " \u4E2A Agent", count ? " \xB7 " + count + " \u4E2A\u5728\u5FD9" : "")), /* @__PURE__ */ React2.createElement("div", { className: "row go-label" }, /* @__PURE__ */ React2.createElement("b", { className: "grow" }, "\u7FA4"), /* @__PURE__ */ React2.createElement("small", null, at.length || "")), /* @__PURE__ */ React2.createElement("div", { className: "scroll" }, at.map((r) => {
    const need = r.tasks.find((t) => t.state === "need"), last = visibleEvents(r).findLast((e) => e.kind !== "note" && !e.direct);
    return /* @__PURE__ */ React2.createElement("button", { key: r.id, className: "glass go-group", onClick: () => enter(r.id) }, /* @__PURE__ */ React2.createElement("div", { className: "row" }, /* @__PURE__ */ React2.createElement("b", { className: "grow cut" }, r.title), /* @__PURE__ */ React2.createElement("small", null, ago(r.updated, now))), /* @__PURE__ */ React2.createElement(Meter, { tasks: r.tasks }), r.members.map((m) => /* @__PURE__ */ React2.createElement("div", { key: m.id, className: "row go-seat" }, /* @__PURE__ */ React2.createElement(A, { id: m.agent, size: 17 }), name(m.agent), /* @__PURE__ */ React2.createElement("span", { className: "cut" }, m.offline ? "\u79BB\u7EBF" : m.asks.length || m.waiting ? "\u7B49\u4F60\u51B3\u5B9A" : r.paused ? "\u6682\u505C" : holding(r, m.id)?.title || (m.busy ? "\u5728\u5FD9" : "\u7A7A\u95F2")))), /* @__PURE__ */ React2.createElement("div", { className: "go-last cut" }, pending(r) ? /* @__PURE__ */ React2.createElement("b", { className: "blue" }, "\u7B49\u4F60\uFF1A", need?.title || "\u6709\u8BF7\u6C42\u5F85\u5904\u7406") : last ? /* @__PURE__ */ React2.createElement(React2.Fragment, null, /* @__PURE__ */ React2.createElement("b", null, name(last.by)), "\xA0 ", last.message) : r.failed ? "\u6709\u6210\u5458\u672A\u63D0\u4EA4" : r.done ? "\u5DF2\u590D\u6838" : r.empty ? "\u7B49\u5F85\u9996\u6761\u4EFB\u52A1" : "\u51C6\u5907\u4E2D"));
  }), !at.length && /* @__PURE__ */ React2.createElement("div", { className: "go-empty" }, head ? "\u8FD9\u4E2A\u65F6\u95F4\u8FD8\u6CA1\u6709\u7FA4" : "\u8FD8\u6CA1\u6709\u7FA4"), /* @__PURE__ */ React2.createElement("button", { className: "go-add", onClick: () => newGroup() }, /* @__PURE__ */ React2.createElement(I, { k: "plus", size: 20 }), "\u62C9\u4E00\u4E2A\u7FA4"), !example && !rooms.length && /* @__PURE__ */ React2.createElement("button", { className: "go-trial", onClick: () => simulate(false) }, "\u67E5\u770B\u65E5\u62A5\u793A\u4F8B\uFF08\u6A21\u62DF\uFF09"))), /* @__PURE__ */ React2.createElement(Honey, { ...{ devices, rooms: at, rows, enter, now, head, setHead, newGroup, allEvents: activity(rooms) } }), /* @__PURE__ */ React2.createElement("section", { className: "go-news" }, /* @__PURE__ */ React2.createElement("div", { className: "go-label" }, /* @__PURE__ */ React2.createElement("b", null, "\u52A8\u6001")), /* @__PURE__ */ React2.createElement("div", { className: "scroll" }, /* @__PURE__ */ React2.createElement(Events, { ...{ rows, enter, now } }), !rows.length && /* @__PURE__ */ React2.createElement("small", null, "\u8FD8\u6CA1\u6709\u52A8\u6001"))));
}
function Answer({ q, options = [], free = true, send, busy: busy2 }) {
  const [v, set] = useState2("");
  return /* @__PURE__ */ React2.createElement("div", { className: "go-inset" }, /* @__PURE__ */ React2.createElement("div", { className: "pre" }, q), /* @__PURE__ */ React2.createElement("div", { className: "row wrap" }, options.map((o) => /* @__PURE__ */ React2.createElement("button", { className: "chip", key: o.id ?? o, disabled: busy2, onClick: () => send(o.id != null ? { option: o.id } : { text: o }) }, o.kind === "allow-once" ? "\u5141\u8BB8\u8FD9\u4E00\u6B21" : o.kind === "reject" ? "\u62D2\u7EDD" : o.label || o))), free && /* @__PURE__ */ React2.createElement("div", { className: "row" }, /* @__PURE__ */ React2.createElement("input", { className: "grow", value: v, placeholder: "\u8F93\u5165\u56DE\u590D", onChange: (e) => set(e.target.value) }), /* @__PURE__ */ React2.createElement("button", { className: "chip on", disabled: busy2 || !v.trim(), onClick: () => send({ text: v }) }, "\u56DE\u590D")));
}
function TaskBoard({ r, send, busy: busy2, openTask, setTask, setTarget, onAdd, collapsed, toggle }) {
  const done = r.tasks.filter((t) => t.state === "done").length;
  return /* @__PURE__ */ React2.createElement("div", { className: "go-board glass scroll" }, /* @__PURE__ */ React2.createElement("button", { className: "row full", onClick: toggle }, /* @__PURE__ */ React2.createElement("b", { className: "grow" }, "\u770B\u677F"), /* @__PURE__ */ React2.createElement("small", null, r.tasks.length, " \u4EF6\u505A\u5B8C ", done, " \u4EF6"), /* @__PURE__ */ React2.createElement(I, { k: collapsed ? "up" : "down", size: 14 })), /* @__PURE__ */ React2.createElement(Meter, { tasks: r.tasks }), !collapsed && /* @__PURE__ */ React2.createElement(React2.Fragment, null, r.members.flatMap((m) => m.asks.map((a) => /* @__PURE__ */ React2.createElement(Answer, { key: m.id + a.id, q: [name(m.agent), a.title, a.text].filter(Boolean).join("\n"), options: a.options, free: a.free, busy: !!busy2, send: (body) => send("ask", { ...body, member: m.id, ask: a.id }) }))), r.tasks.map((t) => {
    const finished = t.state === "done", who = r.members.find((m) => m.id === t.who);
    return /* @__PURE__ */ React2.createElement("div", { key: t.id, className: "go-task" }, /* @__PURE__ */ React2.createElement("button", { className: "row full", "aria-expanded": t.id === openTask, title: t.title, onClick: () => setTask(openTask === t.id ? null : t.id) }, /* @__PURE__ */ React2.createElement("span", { className: "go-status " + t.state }, t.state === "failed" ? "!" : finished ? /* @__PURE__ */ React2.createElement(I, { k: "check", size: 11 }) : t.state === "need" ? "?" : ""), /* @__PURE__ */ React2.createElement("span", { className: "grow cut " + (finished ? "strike" : "") }, r.each ? name(who?.agent || t.who) || t.title : t.title), /* @__PURE__ */ React2.createElement("small", { className: "cut" }, t.state === "failed" ? "\u672A\u63D0\u4EA4" : finished ? ago(t.time || r.updated) : t.state === "need" ? "\u7B49\u4F60\u51B3\u5B9A" : t.step ? t.step + "/" + t.steps.length : who?.doing || (!t.who ? "\u6CA1\u4EBA\u8BA4\u9886" : "")), t.who && /* @__PURE__ */ React2.createElement(A, { id: who?.agent || t.who })), (openTask === t.id || t.state === "need") && /* @__PURE__ */ React2.createElement("div", { className: "go-taskbody" }, !!t.steps?.length && /* @__PURE__ */ React2.createElement(StepList, { t }), !!(t.result || t.details) && /* @__PURE__ */ React2.createElement("div", { className: "pre" }, t.result || t.details), !!t.files?.length && /* @__PURE__ */ React2.createElement("div", { className: "pre small" }, r.demo ? t.files.join("\n") : t.files.map((path) => /* @__PURE__ */ React2.createElement("button", { className: "chip", key: path, disabled: !!busy2, onClick: () => send("file", { task: t.id, path }) }, "\u4E0B\u8F7D ", path))), t.state === "need" && (r.demo ? /* @__PURE__ */ React2.createElement("span", null, t.question, " ", /* @__PURE__ */ React2.createElement("small", null, "\uFF08\u793A\u4F8B\uFF09")) : /* @__PURE__ */ React2.createElement(Answer, { q: t.question, options: t.options, busy: !!busy2, send: (body) => send("answer", { ...body, task: t.id }) })), !r.demo && !finished && t.state !== "failed" && /* @__PURE__ */ React2.createElement(Assign, { ...{ r, t, send, busy: busy2 } }), !r.demo && t.who && /* @__PURE__ */ React2.createElement("button", { className: "chip on", onClick: () => setTarget(t.who) }, "\u8865\u4E00\u53E5\u7ED9 ", name(t.who)), !t.who && !t.details && /* @__PURE__ */ React2.createElement("small", null, "\u7B49\u5F85\u6210\u5458\u8BA4\u9886")));
  }), !r.tasks.length && /* @__PURE__ */ React2.createElement("small", { className: "line" }, "\u7B49\u5F85\u6210\u5458\u6DFB\u52A0\u4EFB\u52A1"), !r.each && /* @__PURE__ */ React2.createElement("button", { className: "row go-addtask", onClick: onAdd }, /* @__PURE__ */ React2.createElement(I, { k: "plus" }), "\u52A0\u4E00\u4EF6\u4E8B")));
}
function Speech({ e, r, now, pick, send, catalog }) {
  const member = r.members.find((m) => m.id === e.by);
  const stamp = e.selection && modelText(catalog.find((a) => a.id === member?.agent), e.selection, true);
  const [more, expand] = useState2(false);
  const to = [].concat(e.to || []).filter((v) => v !== "you"), mine = e.by === "you", long = e.message.length > 140;
  if (e.kind === "note") return /* @__PURE__ */ React2.createElement("div", { className: "go-note" }, /* @__PURE__ */ React2.createElement("button", { disabled: !e.task, onClick: () => pick(e.task) }, /* @__PURE__ */ React2.createElement(A, { id: e.by, size: 17 }), name(e.by), " ", e.message, stamp && /* @__PURE__ */ React2.createElement("small", null, " \xB7 ", stamp), e.state === "done" && /* @__PURE__ */ React2.createElement(React2.Fragment, null, /* @__PURE__ */ React2.createElement("span", null, " \xB7 ", ago(e.time, now)), /* @__PURE__ */ React2.createElement("strong", null, r.events.filter((a) => a.state === "done" && a.time < e.time).length, "\u2192", r.events.filter((a) => a.state === "done" && a.time <= e.time).length, "/", r.tasks.length))), !!e.files?.length && /* @__PURE__ */ React2.createElement("div", { className: "row wrap" }, e.files.slice(0, 3).map((f, i) => /* @__PURE__ */ React2.createElement("button", { className: "chip", key: i, title: f, onClick: () => pick(e.task) }, /* @__PURE__ */ React2.createElement(I, { k: "file", size: 13 }), f.split("/").pop())), e.files.length > 3 && /* @__PURE__ */ React2.createElement("button", { className: "chip", onClick: () => pick(e.task) }, "+", e.files.length - 3)));
  return /* @__PURE__ */ React2.createElement("div", { className: "go-speech" + (mine ? " mine" : "") }, !mine && /* @__PURE__ */ React2.createElement("div", { className: "row" }, /* @__PURE__ */ React2.createElement(A, { id: e.by, size: 19 }), /* @__PURE__ */ React2.createElement("b", null, name(e.by)), stamp && /* @__PURE__ */ React2.createElement("small", { className: "go-modelstamp cut", title: stamp }, stamp), /* @__PURE__ */ React2.createElement("small", null, r.members.find((m) => m.id === e.by)?.device || r.device || "\u672C\u673A", " \xB7 ", ago(e.time, now))), /* @__PURE__ */ React2.createElement("div", { className: "go-bubble pre" + (e.kind === "error" ? " error" : "") }, e.quote && /* @__PURE__ */ React2.createElement("div", { className: "go-quote cut" }, e.quote), to.map((id) => /* @__PURE__ */ React2.createElement("span", { key: id, className: "mention" }, "@ ", /* @__PURE__ */ React2.createElement(A, { id, size: 16 }), " ", name(id))), long && !more ? e.message.split("\n")[0].slice(0, 130) + (e.message.split("\n")[0].length > 130 ? "\u2026" : "") : e.message, e.attachments?.map((f) => /* @__PURE__ */ React2.createElement("button", { key: f.id, className: "chip", onClick: () => send("file", { file: f.id }) }, "\u4E0B\u8F7D ", f.name)), long && /* @__PURE__ */ React2.createElement("button", { className: "go-original", onClick: () => expand(!more) }, more ? "\u6536\u8D77" : "\u770B\u539F\u6587 \xB7 " + e.message.length + " \u5B57", " ", /* @__PURE__ */ React2.createElement(I, { k: more ? "up" : "down", size: 12 }))));
}
function Room({ r, catalog, enter, act, waiting, newGroup, now, simulate, showDialog, drafts }) {
  const [to, target] = useState2(""), [op, mode] = useState2("say"), [msg, type] = useState2(drafts.current[r.id] || ""), [openTask, setTask] = useState2(null), [collapsed, collapse] = useState2(false), [popup, pop] = useState2(false), [expanded, expand] = useState2(false);
  const [files, set] = useState2([]), [reading, loading] = useState2(false);
  const log = useRef2(), follow = useRef2(true), input = useRef2();
  const events = visibleEvents(r).filter((e) => !e.direct && (!e.state || e.state !== "need"));
  const doing = r.members.filter((m) => m.busy);
  const pick = (id) => {
    collapse(false);
    setTask(id);
  };
  const send = (op2, body = {}) => act(op2, { room: r.id, ...body });
  useLayoutEffect(() => {
    if (follow.current && log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [events.at(-1)?.id, doing.length]);
  function setTarget(id = "", kind = "say") {
    if (r.demo) {
      showDialog({ kind: "try", each: r.each });
      return;
    }
    mode(kind);
    target(id);
    pop(false);
    input.current?.focus();
  }
  const go = () => enter(null);
  const update = (s) => {
    type(s);
    drafts.current[r.id] = s;
  };
  async function submit() {
    if (!msg.trim() || waiting || r.demo || reading) return;
    if (await send(op, { text: msg, to, files: op === "say" ? files : void 0 })) {
      if (op === "say") set([]);
      update("");
      mode("say");
      target("");
      follow.current = true;
      if (log.current) log.current.scrollTop = log.current.scrollHeight;
    }
  }
  return /* @__PURE__ */ React2.createElement("div", { className: "go-room" }, /* @__PURE__ */ React2.createElement("div", { className: "go-chat" }, /* @__PURE__ */ React2.createElement("header", { className: "row" }, /* @__PURE__ */ React2.createElement(Btn, { className: "round lift", k: "back", size: 22, title: "\u8FD4\u56DE\u8702\u5DE2", onClick: go }), /* @__PURE__ */ React2.createElement("button", { className: "go-name lift", onClick: () => showDialog({ kind: "room", r }) }, /* @__PURE__ */ React2.createElement("b", { className: "cut" }, r.title), /* @__PURE__ */ React2.createElement("small", { className: "cut" }, r.members.length, " \u4E2A Agent \u548C\u4F60 \xB7 ", r.device || (r.demo ? "\u65E5\u62A5\u6F14\u793A" : r.members.some((m) => m.host) ? "\u8DE8\u8BBE\u5907" : "\u672C\u673A")))), /* @__PURE__ */ React2.createElement("div", { className: "go-log scroll grow", ref: log, onScroll: (e) => {
    const x = e.currentTarget;
    follow.current = x.scrollHeight - x.clientHeight - x.scrollTop < 65;
  } }, r.empty && /* @__PURE__ */ React2.createElement("div", { className: "go-blank" }, /* @__PURE__ */ React2.createElement(I, { k: "chat", size: 26 }), /* @__PURE__ */ React2.createElement("b", null, "\u7B49\u5F85\u9996\u6761\u4EFB\u52A1"), /* @__PURE__ */ React2.createElement("small", null, "\u9879\u76EE\u5DF2\u521B\u5EFA\u3002\u53D1\u9001\u6D88\u606F\u540E\uFF0C\u6210\u5458\u624D\u4F1A\u5F00\u59CB", r.each ? "\u72EC\u7ACB\u4F5C\u7B54" : "\u534F\u4F5C", "\u3002")), events.map((e) => /* @__PURE__ */ React2.createElement(Speech, { key: e.id, ...{ e, r, now, pick, send, catalog } }))), /* @__PURE__ */ React2.createElement("div", { className: "go-dock" }, !!doing.length && !r.paused && /* @__PURE__ */ React2.createElement("div", { className: "row" }, /* @__PURE__ */ React2.createElement("div", { className: "lift grow go-doing" }, doing.slice(0, expanded ? doing.length : 1).map((m, i) => /* @__PURE__ */ React2.createElement("button", { className: "row full", key: m.id, onClick: () => expand(!expanded) }, /* @__PURE__ */ React2.createElement(A, { id: m.agent, size: 19 }), /* @__PURE__ */ React2.createElement("b", null, name(m.agent)), /* @__PURE__ */ React2.createElement("span", { className: "grow cut" }, m.doing || holding(r, m.id)?.title || "\u5DE5\u4F5C\u4E2D"), !i && doing.length > 1 && !expanded ? "+" + (doing.length - 1) : "", /* @__PURE__ */ React2.createElement(I, { k: expanded ? "down" : "up" })))), /* @__PURE__ */ React2.createElement(Btn, { k: "stop", className: "round lift", title: r.demo ? "\u6F14\u793A\u8BF4\u660E" : "\u5168\u90E8\u6682\u505C", disabled: !!waiting, onClick: () => r.demo ? showDialog({ kind: "try" }) : send("stop") })), r.demo && !r.sample && /* @__PURE__ */ React2.createElement("div", { className: "row go-replay" }, /* @__PURE__ */ React2.createElement("small", { className: "grow" }, "\u56FA\u5B9A\u6F14\u793A \xB7 \u4E0D\u8C03\u7528\u6A21\u578B"), /* @__PURE__ */ React2.createElement("button", { className: "chip", onClick: () => simulate(r.each) }, "\u91CD\u65B0\u6F14\u793A"), /* @__PURE__ */ React2.createElement("button", { className: "chip on", onClick: () => simulate(!r.each) }, r.each ? "\u5206\u5DE5\u505A" : "\u5404\u60F3\u5404\u7684")), popup && /* @__PURE__ */ React2.createElement("div", { className: "go-menu lift" }, ["", ...r.members.map((m) => m.id)].map((id) => /* @__PURE__ */ React2.createElement("button", { className: "row", key: id, onClick: () => setTarget(id, op) }, id && /* @__PURE__ */ React2.createElement(A, { id }), id ? name(id) : "\u5927\u5BB6"))), !r.demo && op === "say" && /* @__PURE__ */ React2.createElement(Files, { ...{ files, set, loading }, disabled: !!waiting || reading }), /* @__PURE__ */ React2.createElement("div", { className: "go-compose row lift" }, r.demo ? /* @__PURE__ */ React2.createElement("button", { className: "grow go-placeholder", onClick: () => showDialog({ kind: "try", each: r.each }) }, r.sample ? "\u5BF9\u5927\u5BB6\u8BF4\u2026" : "\u65B0\u5EFA\u771F\u5B9E\u7FA4\u2026") : /* @__PURE__ */ React2.createElement(React2.Fragment, null, /* @__PURE__ */ React2.createElement("button", { className: "go-to", "aria-label": "\u9009\u62E9\u6536\u4EF6\u4EBA", onClick: () => pop(!popup) }, "@", name(to)), op === "add" && /* @__PURE__ */ React2.createElement("button", { className: "chip on", onClick: () => mode("say") }, "\u52A0\u4EFB\u52A1 \xD7"), /* @__PURE__ */ React2.createElement("textarea", { disabled: !!waiting, ref: input, rows: 1, value: msg, onChange: (e) => update(e.target.value), onKeyDown: (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && !e.nativeEvent.isComposing) submit();
  }, placeholder: op === "add" ? "\u4EFB\u52A1\u6807\u9898\uFF0C\u6700\u591A 180 \u5B57" : r.paused ? "\u53D1\u9001\u540E\u7EE7\u7EED\u534F\u4F5C\u2026" : to ? "\u5BF9 " + name(to) + " \u8BF4\u2026" : r.empty ? "\u8F93\u5165\u9996\u6761\u4EFB\u52A1\uFF0C\u53D1\u9001\u540E\u5F00\u59CB\u2026" : "\u5BF9\u5927\u5BB6\u8BF4\u2026" })), /* @__PURE__ */ React2.createElement(Btn, { className: "round", k: "send", size: 21, title: r.demo ? "\u6F14\u793A\u8BF4\u660E" : op === "add" ? "\u786E\u8BA4\u6DFB\u52A0\u4EFB\u52A1" : "\u53D1\u9001\u6D88\u606F", disabled: !r.demo && (!!waiting || reading || !msg.trim()), onClick: () => r.demo ? showDialog({ kind: "try", each: r.each }) : submit() })))), /* @__PURE__ */ React2.createElement("div", { className: "go-boardcol" }, /* @__PURE__ */ React2.createElement("button", { className: "go-members lift" + (r.demo ? "" : " go-roster scroll"), "aria-label": "\u7FA4\u6210\u5458", onClick: () => showDialog({ kind: "room", r }) }, r.members.map((m) => {
    const a = catalog.find((a2) => a2.id === m.agent);
    const text = m.host ? "\u5BF9\u65B9\u8BBE\u5907" : (m.live ? "" : m.previous ? "\u4E0A\u6B21 \xB7 " : "\u9884\u8BBE \xB7 ") + modelText(a, m.selection || a?.defaults);
    return r.demo ? /* @__PURE__ */ React2.createElement(A, { key: m.id, id: m.agent, size: 29 }) : /* @__PURE__ */ React2.createElement("span", { className: "row", key: m.id, title: name(m.agent) + " \xB7 " + text }, /* @__PURE__ */ React2.createElement(A, { id: m.agent, size: 19 }), /* @__PURE__ */ React2.createElement("span", { className: "cut" }, name(m.agent)), /* @__PURE__ */ React2.createElement("small", { className: "cut grow" }, text), /* @__PURE__ */ React2.createElement(I, { k: "right", size: 13 }));
  })), /* @__PURE__ */ React2.createElement(TaskBoard, { ...{ r, send, busy: waiting, openTask, setTask, setTarget, collapsed, toggle: () => collapse(!collapsed), onAdd: () => setTarget("", "add") } })));
}
function Dialog({ title, close, children, waiting }) {
  const box = useRef2();
  useLayoutEffect(() => {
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
  return /* @__PURE__ */ React2.createElement("dialog", { className: "go-dialog", "aria-label": title, ref: box, onCancel: (e) => {
    e.preventDefault();
    if (!waiting) close();
  }, onClick: (e) => {
    if (!waiting && e.target === box.current) {
      const b = box.current.getBoundingClientRect();
      if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) close();
    }
  } }, /* @__PURE__ */ React2.createElement("div", { className: "go-dialogtop row" }, /* @__PURE__ */ React2.createElement("h2", { className: "grow cut" }, title), /* @__PURE__ */ React2.createElement(Btn, { k: "cross", title: "\u5173\u95ED\u5F39\u7A97", onClick: close, disabled: !!waiting })), children);
}
function Diagram({ each }) {
  const hex = (x, y, s, lit) => /* @__PURE__ */ React2.createElement("path", { key: x + "-" + y, transform: "translate(" + x + " " + y + ") scale(" + s + ")", d: "M0-12 10.4-6V6L0 12-10.4 6V-6Z", fill: lit ? "var(--gold)" : "var(--soft)", fillOpacity: lit ? 0.5 : 1, stroke: "var(--sub)", strokeWidth: "1.3" });
  return /* @__PURE__ */ React2.createElement("svg", { width: "102", height: "54", viewBox: "0 0 102 54", "aria-hidden": "true" }, /* @__PURE__ */ React2.createElement("g", { stroke: each ? "var(--sub)" : "var(--gold)", strokeWidth: each ? 1 : 1.9 }, /* @__PURE__ */ React2.createElement("path", { d: each ? "M27 17 62 24M38 27H62M27 37 62 30" : "M29 24 59 16M29 27H71M29 30 59 38" })), each ? /* @__PURE__ */ React2.createElement(React2.Fragment, null, hex(11, 12, 0.75, true), hex(26, 27, 0.75, true), hex(11, 42, 0.75, true), hex(80, 27, 1, false)) : /* @__PURE__ */ React2.createElement(React2.Fragment, null, hex(13, 27, 1.08, false), hex(70, 12, 0.75, true), hex(84, 27, 0.75, true), hex(70, 42, 0.75, true)));
}
var auth = (a) => a?.remote ? "\u5DF2\u8FDE\u63A5" : !a?.installed ? "\u672A\u5B89\u88C5" : a.auth === "unavailable" ? "\u8FDE\u63A5\u5931\u8D25" : !a.ready ? "\u9700\u8981\u767B\u5F55" : a.auth === "ok" ? "\u5DF2\u7528\u8D26\u53F7\u767B\u5F55" : "\u5DF2\u68C0\u6D4B\u5230";
function NewRoom({ init, data, act, waiting, simulate, error }) {
  const [project, rename] = useState2(""), [selections, pick] = useState2({});
  const [each, how] = useState2(!!init.each), [goal, edit] = useState2(""), [confirm, review] = useState2(false);
  const all = data.catalog, ready = all.filter((a) => a.ready).map((a) => a.id);
  const [folder, path] = useState2(""), [files, set] = useState2([]), [reading, loading] = useState2(false), [modes, permit] = useState2({});
  const local = all.filter((a) => a.ready && !a.remote).map((a) => a.id);
  const leadId = ready.find((id) => id === init.lead) || local.find((x) => aid(x) === aid(init.lead)) || local[0];
  const [ids, setIds] = useState2(() => initialMembers(local, leadId, init.solo));
  const [first, lead] = useState2([leadId].filter(Boolean));
  const tool = (id) => all.find((a) => a.id === id);
  const title = (id) => name(id) + (tool(id)?.on ? " \xB7 " + tool(id).on : "");
  const access = (id) => modes[id] || tool(id)?.defaults?.mode || tool(id)?.modes?.[0];
  const ordered = [...first, ...ids.filter((x) => !first.includes(x))];
  function toggle(id) {
    const next = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
    setIds(next);
    const kept = first.filter((x) => next.includes(x));
    lead(kept.length ? kept : next.slice(0, 1));
  }
  const empty = !goal.trim();
  const choice = (id) => selections[id] || tool(id)?.defaults || {};
  const eligible = (!empty || !!project.trim() && !files.length) && ids.length >= (init.solo ? 1 : 2) && ids.length <= 8 && ids.some((id) => local.includes(id)) && ids.every((id) => ready.includes(id)) && !waiting && !reading;
  const top = useRef2();
  useLayoutEffect(() => {
    top.current.closest("dialog").scrollTop = 0;
  }, [confirm]);
  return /* @__PURE__ */ React2.createElement("div", { className: "go-form", ref: top }, confirm ? /* @__PURE__ */ React2.createElement(React2.Fragment, null, /* @__PURE__ */ React2.createElement("h3", null, empty ? "\u786E\u8BA4\u521B\u5EFA\u7A7A\u9879\u76EE" : "\u786E\u8BA4\u8FD0\u884C\u4EFB\u52A1"), project.trim() && /* @__PURE__ */ React2.createElement("b", { className: "pre" }, project.trim()), empty ? /* @__PURE__ */ React2.createElement("p", null, "\u53EA\u4FDD\u5B58\u9879\u76EE\u548C\u6210\u5458\u8BBE\u7F6E\u3002\u4E0D\u4F1A\u53D1\u9001\u6D88\u606F\u6216\u6D3E\u53D1\u4EFB\u52A1\u3002") : /* @__PURE__ */ React2.createElement("div", { className: "glass pre go-confirm" }, goal), /* @__PURE__ */ React2.createElement("div", { className: "row wrap" }, ordered.map((id) => /* @__PURE__ */ React2.createElement("span", { className: "chip", key: id }, /* @__PURE__ */ React2.createElement(A, { id }), title(id), " ", tool(id)?.remote ? "" : modelText(tool(id), choice(id)), " \xB7 ", tool(id)?.remote ? "\u5BF9\u65B9\u8BBE\u5907\u6743\u9650" : modeTitle(access(id)))), init.solo ? "\u5355\u72EC\u5BF9\u8BDD" : each ? "\u5404\u60F3\u5404\u7684" : "\u5206\u5DE5\u505A"), !empty && /* @__PURE__ */ React2.createElement("p", null, "\u4EFB\u52A1\u4F1A\u53D1\u7ED9\u6240\u9009\u5DE5\u5177\uFF0C\u53EF\u80FD\u591A\u8F6E\u8C03\u7528\u6A21\u578B\u5E76\u6D88\u8017\u5404\u81EA\u7684\u989D\u5EA6\u3002\u6210\u5458\u6309\u5404\u81EA\u6743\u9650\u4F7F\u7528\u672C\u673A\u5DE5\u5177\u3002\u5DE5\u4F5C\u76EE\u5F55\u4E0D\u9650\u5236\u5B83\u4EEC\u8BBF\u95EE\u5176\u4ED6\u6587\u4EF6\u3002"), ids.some((id) => tool(id)?.remote) && /* @__PURE__ */ React2.createElement("p", null, "\u4EFB\u52A1\u4F1A\u53D1\u5F80\u9009\u4E2D\u7684\u53D7\u4FE1\u8BBE\u5907\u3002\u5404\u8BBE\u5907\u4F7F\u7528\u5404\u81EA\u6587\u4EF6\uFF0C\u9644\u4EF6\u4EC5\u4FDD\u5B58\u5728\u672C\u673A\u3002"), files.length > 0 && /* @__PURE__ */ React2.createElement("div", { className: "go-inset" }, "\u5C06\u590D\u5236\u5230\u5DE5\u4F5C\u76EE\u5F55\u5E76\u4F9B\u6210\u5458\u8BFB\u53D6 \xB7 ", files.map((f) => f.name).join("\u3001")), /* @__PURE__ */ React2.createElement("div", { className: "go-inset" }, folder.trim() || data.work + " / \u4EFB\u52A1-\u2026"), /* @__PURE__ */ React2.createElement("div", { className: "row" }, /* @__PURE__ */ React2.createElement("button", { className: "chip", onClick: () => review(false), disabled: !!waiting }, "\u8FD4\u56DE\u4FEE\u6539"), /* @__PURE__ */ React2.createElement("span", { className: "grow" }), /* @__PURE__ */ React2.createElement("button", { className: "go-action", disabled: !eligible, onClick: () => act("create", { each, agents: ordered, first, title: project.trim(), empty, selections, goal, confirm: true, files, modes, solo: !!init.solo, folder: folder.trim(), folderConfirm: !!folder.trim() }) }, waiting ? "\u5904\u7406\u4E2D\u2026" : empty ? "\u53EA\u521B\u5EFA\u9879\u76EE" : "\u786E\u8BA4\u5E76\u5F00\u59CB"))) : /* @__PURE__ */ React2.createElement(React2.Fragment, null, /* @__PURE__ */ React2.createElement("h3", null, "\u9879\u76EE\u540D\u79F0 ", /* @__PURE__ */ React2.createElement("small", null, "\u53EA\u586B\u540D\u79F0\u5373\u53EF\u521B\u5EFA\u7A7A\u9879\u76EE")), /* @__PURE__ */ React2.createElement("input", { className: "go-path", "aria-label": "\u9879\u76EE\u540D\u79F0", value: project, onChange: (e) => rename(e.target.value), maxLength: 120, placeholder: "\u4F8B\u5982\uFF0C\u5B63\u5EA6\u590D\u76D8" }), /* @__PURE__ */ React2.createElement("h3", null, "\u9996\u6761\u4EFB\u52A1 ", /* @__PURE__ */ React2.createElement("small", null, "\u53EF\u9009\uFF0C\u786E\u8BA4\u5F00\u59CB\u540E\u624D\u4F1A\u53D1\u9001")), /* @__PURE__ */ React2.createElement("textarea", { rows: 2, placeholder: "\u7559\u7A7A\uFF0C\u7A0D\u540E\u5728\u9879\u76EE\u91CC\u53D1\u9001\u9700\u6C42", "aria-label": "\u9996\u6761\u4EFB\u52A1", value: goal, onChange: (e) => edit(e.target.value), maxLength: 1e4 }), /* @__PURE__ */ React2.createElement(Files, { ...{ files, set, loading }, disabled: !!waiting || reading }), !init.solo && /* @__PURE__ */ React2.createElement(React2.Fragment, null, /* @__PURE__ */ React2.createElement("h3", null, "\u600E\u4E48\u505A"), /* @__PURE__ */ React2.createElement("div", { className: "go-modes" }, [false, true].map((x) => /* @__PURE__ */ React2.createElement("button", { key: "" + x, "aria-pressed": x === each, onClick: () => how(x) }, /* @__PURE__ */ React2.createElement(Diagram, { each: x }), /* @__PURE__ */ React2.createElement("b", null, x ? "\u5404\u60F3\u5404\u7684" : "\u5206\u5DE5\u505A"), /* @__PURE__ */ React2.createElement("span", null, x ? "\u90FD\u7B54\u4E00\u904D\uFF0C\u518D\u5408\u6210\u7ED3\u8BBA" : "\u62C6\u6210\u51E0\u4EF6\uFF0C\u5404\u505A\u4E00\u4EFD")))), /* @__PURE__ */ React2.createElement("h3", null, "\u53EB\u4E0A\u8C01 ", /* @__PURE__ */ React2.createElement("small", null, "2 \u81F3 8 \u4F4D\uFF0C\u81F3\u5C11\u4E00\u4F4D\u6765\u81EA\u672C\u673A")), /* @__PURE__ */ React2.createElement("div", { className: "row wrap" }, all.map((a) => /* @__PURE__ */ React2.createElement("button", { className: "chip", "aria-pressed": ids.includes(a.id), key: a.id, disabled: !a.ready, onClick: () => toggle(a.id) }, /* @__PURE__ */ React2.createElement(A, { id: a.id, size: 22 }), title(a.id), !a.ready ? " \xB7 " + auth(a) : "")))), ids.length > 0 && /* @__PURE__ */ React2.createElement(React2.Fragment, null, /* @__PURE__ */ React2.createElement("h3", null, "\u6210\u5458\u8BBE\u7F6E ", /* @__PURE__ */ React2.createElement("small", null, "\u4EC5\u7528\u4E8E\u672C\u9879\u76EE")), /* @__PURE__ */ React2.createElement("div", { className: "go-choices" }, ids.map((id) => /* @__PURE__ */ React2.createElement("div", { className: "go-choicecard glass", key: id }, /* @__PURE__ */ React2.createElement("div", { className: "row" }, /* @__PURE__ */ React2.createElement(A, { id, size: 22 }), /* @__PURE__ */ React2.createElement("span", { className: "grow cut" }, title(id)), tool(id)?.remote ? /* @__PURE__ */ React2.createElement("small", null, "\u5BF9\u65B9\u8BBE\u5907\u6743\u9650") : /* @__PURE__ */ React2.createElement(Mode, { id, modes: tool(id)?.modes, value: access(id), change: (v) => permit({ ...modes, [id]: v }) })), tool(id) && !tool(id).remote && /* @__PURE__ */ React2.createElement(ModelPicker, { agent: tool(id), value: choice(id), change: (v) => pick({ ...selections, [id]: v }), disabled: !!waiting }))))), !init.solo && !each && ids.length > 0 && /* @__PURE__ */ React2.createElement(React2.Fragment, null, /* @__PURE__ */ React2.createElement("h3", null, "\u7531\u8C01\u5F00\u5934"), /* @__PURE__ */ React2.createElement("div", { className: "row wrap" }, ids.map((id) => /* @__PURE__ */ React2.createElement("button", { className: "chip", key: id, "aria-pressed": first.includes(id), onClick: () => lead(first.includes(id) ? first.length > 1 ? first.filter((x) => x !== id) : [id] : [id, ...first]) }, /* @__PURE__ */ React2.createElement(A, { id }), title(id))))), /* @__PURE__ */ React2.createElement("h3", null, "\u5728\u54EA\u4E2A\u6587\u4EF6\u5939"), /* @__PURE__ */ React2.createElement("input", { className: "go-path", value: folder, onChange: (e) => path(e.target.value), "aria-label": "\u5DE5\u4F5C\u76EE\u5F55", placeholder: "\u7559\u7A7A\u5728 ~/DSH-\u8702\u5DE2 \u4E0B\u65B0\u5EFA\uFF0C\u6216\u586B\u7EDD\u5BF9\u8DEF\u5F84" }), /* @__PURE__ */ React2.createElement("div", { className: "row go-bottom" }, /* @__PURE__ */ React2.createElement("small", null, ids.length > 8 ? "\u6700\u591A\u9009\u62E9 8 \u4F4D\u6210\u5458" : !ids.some((id) => local.includes(id)) ? "\u8BF7\u81F3\u5C11\u9009\u62E9\u4E00\u4F4D\u672C\u673A\u6210\u5458" : empty ? files.length ? "\u9644\u4EF6\u9700\u8981\u9996\u6761\u4EFB\u52A1" : "\u4E0D\u542F\u52A8\u4EFB\u52A1" : "\u4E0B\u4E00\u6B65\u6838\u5BF9\u4EFB\u52A1\u4E0E\u6210\u5458"), /* @__PURE__ */ React2.createElement("span", { className: "grow" }), /* @__PURE__ */ React2.createElement("button", { className: "go-action", onClick: () => review(true), disabled: !eligible }, "\u4E0B\u4E00\u6B65"))), error && /* @__PURE__ */ React2.createElement("p", { role: "alert", className: "error" }, error));
}
function Search({ rooms, enter, now }) {
  const [q, set] = useState2("");
  const word = q.trim().toLowerCase();
  return /* @__PURE__ */ React2.createElement(React2.Fragment, null, /* @__PURE__ */ React2.createElement("input", { type: "search", value: q, onChange: (e) => set(e.target.value), placeholder: "\u641C\u7D22\u7FA4\u540D\u3001\u6D88\u606F\u6216\u4EFB\u52A1", "aria-label": "\u641C\u7D22\u5BF9\u8BDD" }), /* @__PURE__ */ React2.createElement("div", { className: "go-results" }, rooms.filter((r) => !word || [r.title, ...r.tasks.map((t) => t.title), ...r.events.map((e) => e.message)].join(" ").toLowerCase().includes(word)).map((r) => /* @__PURE__ */ React2.createElement("button", { className: "row full", key: r.id, onClick: () => enter(r.id) }, /* @__PURE__ */ React2.createElement(I, { k: "chat" }), /* @__PURE__ */ React2.createElement("b", { className: "grow cut" }, r.title), /* @__PURE__ */ React2.createElement("small", null, ago(r.updated, now))))), /* @__PURE__ */ React2.createElement("small", { className: "go-none" }, "\u6CA1\u6709\u5339\u914D\u7684\u5BF9\u8BDD"));
}
function Extras({ page, net, catalog, example, act, waiting, showDialog, rooms, enter, now, newGroup }) {
  if (page === "chat") return /* @__PURE__ */ React2.createElement("div", { className: "go-extra scroll" }, /* @__PURE__ */ React2.createElement("h1", null, "\u5BF9\u8BDD"), /* @__PURE__ */ React2.createElement("div", { className: "glass" }, /* @__PURE__ */ React2.createElement(Search, { ...{ rooms, enter, now } })), /* @__PURE__ */ React2.createElement("button", { className: "go-add", onClick: () => newGroup() }, /* @__PURE__ */ React2.createElement(I, { k: "plus" }), "\u62C9\u4E00\u4E2A\u7FA4"));
  if (page === "device" && !example) return /* @__PURE__ */ React2.createElement(Network, { ...{ net, act, waiting } });
  if (page === "device") return /* @__PURE__ */ React2.createElement("div", { className: "go-extra scroll" }, /* @__PURE__ */ React2.createElement("h1", null, "\u8BBE\u5907"), /* @__PURE__ */ React2.createElement("small", null, example ? "\u793A\u4F8B\u573A\u666F \xB7 \u4E24\u53F0\u6A21\u62DF\u8BBE\u5907" : "\u672C\u673A \xB7 \u672C\u673A\u6A21\u5F0F"), /* @__PURE__ */ React2.createElement("div", { className: "glass" }, /* @__PURE__ */ React2.createElement("b", null, example ? "\u793A\u4F8B\u8BBE\u5907" : "\u5F53\u524D\u8BBE\u5907"), (example ? ["\u8FD9\u53F0\u7535\u8111", "\u516C\u53F8\u7535\u8111"] : ["\u672C\u673A"]).map((label) => /* @__PURE__ */ React2.createElement("div", { key: label, className: "row go-info" }, /* @__PURE__ */ React2.createElement(I, { k: "device", size: 22 }), /* @__PURE__ */ React2.createElement("div", { className: "grow" }, label, /* @__PURE__ */ React2.createElement("small", { className: "line" }, example ? "\u4EC5\u6F14\u793A" : "\u672C\u673A\u8BBE\u5907")), /* @__PURE__ */ React2.createElement("i", { className: "dot good" })))), /* @__PURE__ */ React2.createElement("p", null, "\u793A\u4F8B\u9875\u9762\u65E0\u6CD5\u914D\u5BF9\u3002\u5207\u5230\u300C\u672C\u673A\u300D\u540E\u6253\u5F00\u300C\u8BBE\u5907\u300D\u7BA1\u7406\u8FDE\u63A5\u3002"));
  return /* @__PURE__ */ React2.createElement("div", { className: "go-extra scroll" }, /* @__PURE__ */ React2.createElement("h1", null, "Agent"), /* @__PURE__ */ React2.createElement("div", { className: "row" }, /* @__PURE__ */ React2.createElement("span", { className: "grow" }, "\u5F53\u524D\u8702\u5DE2 \xB7 ", catalog.filter((a) => a.ready).length, " \u4E2A\u53EF\u7528"), /* @__PURE__ */ React2.createElement("button", { className: "chip", disabled: !!waiting, onClick: () => act("refresh") }, /* @__PURE__ */ React2.createElement(I, { k: "refresh", size: 14 }), waiting ? "\u68C0\u6D4B\u4E2D\u2026" : "\u91CD\u65B0\u68C0\u6D4B")), /* @__PURE__ */ React2.createElement("div", { className: "glass" }, catalog.map((a) => /* @__PURE__ */ React2.createElement("button", { className: "row go-info full", key: a.id, onClick: () => showDialog({ kind: "agent", agent: a.id }) }, /* @__PURE__ */ React2.createElement(A, { id: a.id, size: 30 }), /* @__PURE__ */ React2.createElement("div", { className: "grow" }, a.id === "claude" ? "Claude Code" : name(a.id), /* @__PURE__ */ React2.createElement("small", { className: "line" }, a.on || a.version, " \xB7 ", auth(a))), a.ready && /* @__PURE__ */ React2.createElement("span", { className: "go-modelstamp cut", title: modelText(a) }, a.checking ? "\u68C0\u6D4B\u4E2D\u2026" : a.modelError || modelText(a)), /* @__PURE__ */ React2.createElement("i", { className: "dot " + (a.ready ? "good" : "") }), /* @__PURE__ */ React2.createElement(I, { k: "right" })))), /* @__PURE__ */ React2.createElement("small", { className: "line" }, "Agent \u5728\u5404\u81EA\u6240\u5728\u8BBE\u5907\u4E0A\u8FD0\u884C\uFF0C\u4F7F\u7528\u5404\u81EA\u7684\u8D26\u53F7\u548C\u989D\u5EA6\u3002\u6807\u4E3A\u300C\u5DF2\u68C0\u6D4B\u5230\u300D\u7684\u5DE5\u5177\u4F1A\u5728\u8FD0\u884C\u65F6\u9A8C\u8BC1\u8D26\u53F7\u3002\u9996\u6B21\u4F7F\u7528\u8BF7\u70B9\u300C\u91CD\u65B0\u68C0\u6D4B\u300D\u8BFB\u53D6\u6A21\u578B\u5217\u8868\u3002"));
}
function Sidebar({ page, net, navigate, rooms, example, selected, enter, showDialog, newGroup, read: read2, catalog }) {
  const [filter, set] = useState2(0);
  const shown = rooms.filter((r) => [true, busy(r), pending(r), (read2[r.id] || 0) < r.updated][filter]);
  const labels = { chat: "\u5BF9\u8BDD", hive: "\u8702\u5DE2", device: "\u8BBE\u5907", agent: "Agent" };
  const count = 1 + (net?.devices || []).filter((d) => d.online).length;
  const rows = example ? ["dsh", "claude", "codex", "agy"] : catalog.filter((x) => x.installed).map((x) => x.id);
  return /* @__PURE__ */ React2.createElement("aside", { className: "go-side" }, /* @__PURE__ */ React2.createElement("nav", null, Object.entries(labels).map(([k, v]) => /* @__PURE__ */ React2.createElement("button", { className: "row full " + (page === k ? "selected" : ""), key: k, onClick: () => navigate(k) }, /* @__PURE__ */ React2.createElement(I, { k, size: 18 }), /* @__PURE__ */ React2.createElement("span", { className: "grow" }, v), /* @__PURE__ */ React2.createElement("small", null, k === "hive" ? rooms.filter(pending).length || "" : k === "device" ? example ? 2 : count : "")))), /* @__PURE__ */ React2.createElement("div", { className: "go-tools row wrap" }, rows.map((id, i) => /* @__PURE__ */ React2.createElement("button", { key: id, className: "chip " + (i === 0 ? "ink" : ""), onClick: () => showDialog({ kind: "agent", agent: id }) }, /* @__PURE__ */ React2.createElement(A, { id, size: 15, plain: true }), id === "claude" ? "Claude Code" : name(id), catalog.find((a) => a.id === id)?.on ? " \xB7 " + catalog.find((a) => a.id === id).on : ""))), /* @__PURE__ */ React2.createElement("div", { className: "row go-recent" }, /* @__PURE__ */ React2.createElement("b", { className: "grow" }, "\u6700\u8FD1"), /* @__PURE__ */ React2.createElement(Btn, { k: "dots", title: "\u534F\u4F5C\u6F14\u793A", onClick: () => showDialog({ kind: "try" }) }), /* @__PURE__ */ React2.createElement(Btn, { k: "edit", title: "\u65B0\u5EFA\u7FA4", onClick: () => newGroup() })), /* @__PURE__ */ React2.createElement("div", { className: "row go-filters" }, ["\u5168\u90E8", "\u8FD0\u884C\u4E2D", "\u5F85\u786E\u8BA4", "\u672A\u8BFB"].map((title, i) => /* @__PURE__ */ React2.createElement("button", { key: i, className: "chip " + (filter === i ? "ink" : ""), onClick: () => set(i) }, title))), /* @__PURE__ */ React2.createElement("div", { className: "scroll grow" }, [["\u4ECA\u5929", 0, 1], ["\u6628\u5929", 1, 2], ["\u66F4\u65E9", 2, Infinity]].map(([title, a, b]) => {
    const rows2 = shown.filter((r) => {
      const age = Math.floor(((/* @__PURE__ */ new Date()).setHours(24, 0, 0, 0) - r.updated) / 864e5);
      return age >= a && age < b;
    });
    return rows2.length ? /* @__PURE__ */ React2.createElement("div", { key: title }, /* @__PURE__ */ React2.createElement("small", { className: "line" }, title), rows2.map((r) => /* @__PURE__ */ React2.createElement("button", { className: "row full go-recentrow " + (selected === r.id || !selected && page === "hive" && r.id === shown[0].id ? "selected" : ""), key: r.id, onClick: () => enter(r.id) }, /* @__PURE__ */ React2.createElement("span", { className: "grow cut" }, r.sample && r.id === "sample-login" ? "\u4FEE\u590D\u767B\u5F55\u91CD\u590D\u63D0\u4EA4" : r.title), (read2[r.id] || 0) < r.updated && /* @__PURE__ */ React2.createElement("i", { className: "dot" })))) : null;
  }), !shown.length && /* @__PURE__ */ React2.createElement("small", { className: "line" }, "\u6682\u65E0\u5BF9\u8BDD")), /* @__PURE__ */ React2.createElement("div", { className: "row go-foot" }, /* @__PURE__ */ React2.createElement("i", { className: "dot good" }), /* @__PURE__ */ React2.createElement("div", { className: "grow" }, example ? "\u4E66\u623F\u7535\u8111" : "\u672C\u673A", /* @__PURE__ */ React2.createElement("small", { className: "line" }, example ? "2 \u53F0\u8BBE\u5907 \xB7 \u793A\u4F8B" : count + " \u53F0\u8BBE\u5907\u5728\u7EBF")), /* @__PURE__ */ React2.createElement(Btn, { k: "settings", title: "\u8702\u5DE2\u8BBE\u7F6E", onClick: () => showDialog({ kind: "settings" }) })));
}
async function request(op, fields) {
  const nonce = globalThis.crypto?.randomUUID?.() || Date.now() + "-" + Math.random().toString(16).slice(2);
  const res = await fetch("/local-hive/v1", { method: "POST", headers: { "Content-Type": "application/json", "X-Local-Hive": "1" }, body: JSON.stringify({ op, nonce, ...fields }), signal: AbortSignal.timeout(48e3) });
  const result = await res.json().catch(() => {
    throw Error("\u672A\u8FDE\u63A5\u5230\u8702\u5DE2\u670D\u52A1\uFF08" + res.status + "\uFF09");
  });
  if (!res.ok || !result.catalog && !result.file) throw Error(result.error || "\u65E0\u6CD5\u8BFB\u53D6\u672C\u673A\u72B6\u6001");
  return result;
}
function Panel({ exit }) {
  const [data, show] = useState2(), [selected, go] = useState2(null), [waiting, setBusy] = useState2(""), [error, warn] = useState2(""), [init, dialog] = useState2(null);
  const [page, setPage] = useState2("hive"), [fold, foldUp] = useState2(() => window.innerWidth <= 810), [example, exampleOn] = useState2(false), [theme, setTheme] = useState2(() => localStorage.getItem("hive.palette") || "auto");
  const [now, setNow] = useState2(Date.now), [read2, mark] = useState2({});
  const writing = useRef2(false), reading = useRef2(false), rev = useRef2(0), drafts = useRef2({});
  const samples = useMemo2(() => sample(Date.now()), []);
  const rooms = example ? [...samples, ...(data?.rooms || []).filter((r) => r.demo)] : (data?.rooms || []).filter((r) => !r.demo);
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
    if (id) mark((v) => ({ ...v, [id]: Date.now() }));
  }
  function navigate(k) {
    enter(null);
    setPage(k);
  }
  function source(v) {
    exampleOn(v);
    enter(null);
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
        download(response.file);
        return true;
      }
      show(response);
      setNow(Date.now());
      if (response.selected) {
        source(op === "demo");
        enter(response.selected);
      }
      if (polling) warn((v) => v.startsWith("\u8FDE\u63A5\u4E2D\u65AD") ? "" : v);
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
  useEffect(() => {
    act("state");
  }, []);
  const interval = data?.catalog.some((a) => a.checking) ? 900 : room && !room.sample && !room.paused && !room.done ? 700 : 3e3;
  useEffect(() => {
    const id = setInterval(() => {
      if (!document.hidden) act("state");
    }, interval);
    return () => clearInterval(id);
  }, [interval]);
  useEffect(() => {
    function key(e) {
      if (e.isComposing || init || !data) return;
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
  const simulate = (each) => act("demo", { each });
  const catalog = data?.catalog || [];
  const props = { net: data?.network, catalog, rooms, example, enter, act, showDialog, newGroup, now: example && !room?.id?.startsWith("demo-") ? samples[0].updated + 6e4 : now, simulate, waiting };
  const agent = init && (catalog.find((a) => a.id === init.agent) || catalog.find((a) => !a.remote && aid(a.id) === aid(init.agent)));
  const title = init && { new: init.solo ? "\u5355\u72EC\u5BF9\u8BDD" : "\u62C9\u4E00\u4E2A\u7FA4", settings: "\u8702\u5DE2\u8BBE\u7F6E", agent: name(init.agent), search: "\u641C\u7D22\u5BF9\u8BDD", room: init.r?.title, try: "\u4F53\u9A8C\u8702\u5DE2" }[init.kind];
  return /* @__PURE__ */ React2.createElement("div", { className: "gohive", "data-palette": theme }, /* @__PURE__ */ React2.createElement("style", null, panel_default), /* @__PURE__ */ React2.createElement("div", { className: "go-titlebar row" }, /* @__PURE__ */ React2.createElement(Btn, { k: "panel", title: fold ? "\u5C55\u5F00\u4FA7\u680F" : "\u6536\u8D77\u8702\u5DE2\u4FA7\u680F", onClick: () => foldUp(!fold) }), /* @__PURE__ */ React2.createElement("button", { className: "go-find row", onClick: () => showDialog({ kind: "search" }) }, /* @__PURE__ */ React2.createElement(I, { k: "search", size: 16 }), /* @__PURE__ */ React2.createElement("span", { className: "grow cut" }, "\u641C\u7D22\u5BF9\u8BDD"), /* @__PURE__ */ React2.createElement("small", null, "\u2318 K")), /* @__PURE__ */ React2.createElement("span", { className: "grow" }), /* @__PURE__ */ React2.createElement("div", { className: "go-toggle" }, /* @__PURE__ */ React2.createElement("button", { "aria-pressed": !!example, onClick: () => source(true) }, "\u793A\u4F8B"), /* @__PURE__ */ React2.createElement("button", { "aria-pressed": !example, onClick: () => source(false) }, "\u672C\u673A")), /* @__PURE__ */ React2.createElement("button", { className: "row go-exit", onClick: exit, "aria-label": "\u8FD4\u56DE DSH" }, /* @__PURE__ */ React2.createElement(I, { k: "back", size: 14 }), "DSH")), data ? /* @__PURE__ */ React2.createElement("div", { className: "go-surface " + (fold ? "fold" : "") }, !fold && /* @__PURE__ */ React2.createElement(Sidebar, { ...props, ...{ navigate, page, selected, read: read2 } }), /* @__PURE__ */ React2.createElement("main", null, room ? /* @__PURE__ */ React2.createElement(Room, { key: room.id, r: room, ...props, drafts }) : page === "hive" ? /* @__PURE__ */ React2.createElement(Overview, { key: String(example), ...props }) : /* @__PURE__ */ React2.createElement(Extras, { ...props, page }))) : /* @__PURE__ */ React2.createElement("div", { className: "go-loader" }, /* @__PURE__ */ React2.createElement(I, { k: "hive", size: 28 }), "\u6B63\u5728\u8FDE\u63A5\u672C\u673A\u8702\u5DE2\u2026"), error && !init && /* @__PURE__ */ React2.createElement("div", { role: "alert", className: "go-error" }, error, /* @__PURE__ */ React2.createElement("button", { className: "chip", onClick: () => {
    warn("");
    act("state");
  } }, "\u5237\u65B0")), init && /* @__PURE__ */ React2.createElement(Dialog, { key: init.kind, ...{ title, close, waiting } }, init.kind === "search" && /* @__PURE__ */ React2.createElement(Search, { ...props }), init.kind === "new" && data && /* @__PURE__ */ React2.createElement(NewRoom, { ...{ init, data, act, waiting, simulate, error } }), init.kind === "try" && /* @__PURE__ */ React2.createElement(React2.Fragment, null, /* @__PURE__ */ React2.createElement("p", null, "\u793A\u4F8B\u4F7F\u7528\u6A21\u62DF\u6210\u5458\uFF0C\u4E0D\u4F1A\u8C03\u7528\u6A21\u578B\u3002\u9009\u62E9\u65E5\u62A5\u6848\u4F8B\u56DE\u653E\uFF0C\u6216\u7528\u672C\u673A\u5DE5\u5177\u5F00\u59CB\u81EA\u5DF1\u7684\u4EFB\u52A1\u3002"), /* @__PURE__ */ React2.createElement("div", { className: "go-modes" }, [false, true].map((each) => /* @__PURE__ */ React2.createElement("button", { key: String(each), onClick: () => simulate(each), disabled: !!waiting }, /* @__PURE__ */ React2.createElement(Diagram, { each }), /* @__PURE__ */ React2.createElement("b", null, each ? "\u5404\u60F3\u5404\u7684" : "\u5206\u5DE5\u505A")))), /* @__PURE__ */ React2.createElement("button", { className: "go-add", onClick: () => newGroup() }, "\uFF0B \u62C9\u4E00\u4E2A\u672C\u673A\u7FA4"), error && /* @__PURE__ */ React2.createElement("p", { className: "error" }, error)), init.kind === "settings" && /* @__PURE__ */ React2.createElement(React2.Fragment, null, /* @__PURE__ */ React2.createElement("h3", null, "\u5916\u89C2"), /* @__PURE__ */ React2.createElement("div", { className: "row wrap" }, ["auto", "light", "dark"].map((k, i) => /* @__PURE__ */ React2.createElement("button", { className: "chip", "aria-pressed": theme === k, key: k, onClick: () => {
    setTheme(k);
    localStorage.setItem("hive.palette", k);
  } }, ["\u8DDF\u968F\u7CFB\u7EDF", "\u6D45\u8272", "\u6DF1\u8272"][i]))), /* @__PURE__ */ React2.createElement("p", null, "DSH Swarm \xB7 \u8702\u5DE2 0.4.1 \xB7 DSH Go 2.1.0 \u534F\u4F5C\u5185\u6838\u3002\u793A\u4F8B\u5C55\u793A\u4F5C\u8005\u7684\u6A21\u62DF\u8BBE\u5907\u548C\u4EFB\u52A1\uFF0C\u5207\u6362\u5230\u672C\u673A\u53EF\u67E5\u770B\u771F\u5B9E\u7FA4\u3002\u8DE8\u8BBE\u5907\u8FDE\u63A5\u9ED8\u8BA4\u5173\u95ED\uFF0C\u8BF7\u5728\u300C\u672C\u673A \u2192 \u8BBE\u5907\u300D\u7BA1\u7406\u3002"), /* @__PURE__ */ React2.createElement("button", { className: "go-add", onClick: () => showDialog({ kind: "try" }) }, "\u4F53\u9A8C\u4E24\u79CD\u534F\u4F5C\u65B9\u5F0F")), init.kind === "agent" && /* @__PURE__ */ React2.createElement(React2.Fragment, null, /* @__PURE__ */ React2.createElement("div", { className: "row" }, /* @__PURE__ */ React2.createElement(A, { id: init.agent, size: 48 }), /* @__PURE__ */ React2.createElement("div", null, agent ? (agent.on || "\u672C\u673A") + " \xB7 " + auth(agent) : "\u4EC5\u793A\u4F8B\u4E2D\u53EF\u7528", /* @__PURE__ */ React2.createElement("small", { className: "line" }, agent?.version))), /* @__PURE__ */ React2.createElement("div", { className: "go-results" }, rooms.filter((r) => r.members.some((m) => aid(m.agent) === aid(init.agent))).map((r) => /* @__PURE__ */ React2.createElement("button", { key: r.id, className: "row full", onClick: () => enter(r.id) }, /* @__PURE__ */ React2.createElement(I, { k: "chat" }), r.title))), agent?.id === "acp:workbuddy" && !agent.remote && /* @__PURE__ */ React2.createElement("p", null, "\u4F7F\u7528\u817E\u8BAF WorkBuddy Code CLI \u7684\u8D26\u53F7\u4E0E\u989D\u5EA6\u3002\u5B83\u4E0E WorkBuddy \u684C\u9762\u5E94\u7528\u7684\u767B\u5F55\u72B6\u6001\u53EF\u80FD\u4E0D\u540C\u3002"), agent?.id === "acp:workbuddy" && agent.installed && !agent.ready && /* @__PURE__ */ React2.createElement(React2.Fragment, null, /* @__PURE__ */ React2.createElement("p", null, agent.auth === "unavailable" ? "\u672A\u8FDE\u4E0A CLI\uFF0C\u8BF7\u5148\u91CD\u65B0\u68C0\u6D4B\u3002" : "\u8BF7\u5728\u7EC8\u7AEF\u8FD0\u884C\u4E0B\u9762\u7684\u547D\u4EE4\uFF0C\u6309\u63D0\u793A\u767B\u5F55\u6216\u8F93\u5165 /login\u3002\u5B8C\u6210\u540E\u91CD\u65B0\u68C0\u6D4B\u3002"), /* @__PURE__ */ React2.createElement("input", { className: "go-path", readOnly: true, "aria-label": "WorkBuddy \u767B\u5F55\u547D\u4EE4", onFocus: (e) => e.target.select(), value: "codebuddy" }), /* @__PURE__ */ React2.createElement("button", { disabled: !!waiting, className: "go-add", onClick: () => act("refresh") }, waiting ? "\u68C0\u6D4B\u4E2D\u2026" : "\u91CD\u65B0\u68C0\u6D4B\u767B\u5F55\u72B6\u6001"), error && /* @__PURE__ */ React2.createElement("p", { role: "alert" }, error)), agent?.id === "acp:pi" && /* @__PURE__ */ React2.createElement("p", null, "\u4F7F\u7528\u672C\u673A Pi \u7684\u6269\u5C55\u548C\u6743\u9650\u3002\u53EF\u5728\u4E0B\u65B9\u300C\u65B0\u4F1A\u8BDD\u9ED8\u8BA4\u8BBE\u7F6E\u300D\u4E2D\u9009\u62E9\u6A21\u578B\u3002\u8702\u5DE2\u5DE5\u5177\u53EA\u5728\u901A\u8FC7\u6B64\u63D2\u4EF6\u542F\u52A8\u7684 Pi \u4F1A\u8BDD\u5185\u52A0\u8F7D\u3002"), agent?.id === "acp:agy" && /* @__PURE__ */ React2.createElement("p", null, "\u901A\u8FC7 Antigravity CLI \u8FDE\u63A5\u3002", agent.installed ? "\u4F7F\u7528 CLI \u7684\u8D26\u53F7\u4E0E\u989D\u5EA6\u3002\u82E5\u63D0\u793A\u9700\u8981\u767B\u5F55\uFF0C\u8BF7\u6309\u63D2\u4EF6\u8BF4\u660E\u5B8C\u6210 CLI \u767B\u5F55\u540E\u91CD\u65B0\u68C0\u6D4B\u3002" : "\u8BF7\u5B89\u88C5\u652F\u6301 agy acp \u7684 CLI \u540E\u91CD\u65B0\u68C0\u6D4B\u3002"), agent?.ready && !agent.remote && agent.defaults && /* @__PURE__ */ React2.createElement(Defaults, { ...{ agent, act, waiting, error } }), agent?.ready && !agent.remote && /* @__PURE__ */ React2.createElement("button", { className: "go-add", onClick: () => newGroup(agent.id, true) }, "\u5355\u72EC\u5BF9\u8BDD"), agent?.ready && /* @__PURE__ */ React2.createElement("button", { className: "go-add", onClick: () => newGroup(agent.id) }, "\u7531 ", name(init.agent), " \u7275\u5934\u5EFA\u7FA4")), init.kind === "room" && /* @__PURE__ */ React2.createElement(React2.Fragment, null, /* @__PURE__ */ React2.createElement("p", null, init.r.demo ? "\u793A\u4F8B \xB7 \u4E0D\u8C03\u7528\u771F\u5B9E\u6A21\u578B" : init.r.folder), /* @__PURE__ */ React2.createElement(Summary, { r: room || init.r, act }), (room || init.r).members.map((m) => init.r.demo ? /* @__PURE__ */ React2.createElement("button", { key: m.id, className: "row full go-info", onClick: () => showDialog({ kind: "agent", agent: m.agent }) }, /* @__PURE__ */ React2.createElement(A, { id: m.agent, size: 28 }), /* @__PURE__ */ React2.createElement("b", { className: "grow" }, name(m.agent)), m.doing || "\u7A7A\u95F2", /* @__PURE__ */ React2.createElement(I, { k: "right" })) : /* @__PURE__ */ React2.createElement(Member, { ...{ m, catalog }, key: m.id, busy: !!waiting, apply: (v) => act("member", { room: init.r.id, member: m.id, model: v.model, effort: v.effort, confirm: true }), save: (mode) => act("mode", { room: init.r.id, member: m.id, mode, confirm: true }) })), error && /* @__PURE__ */ React2.createElement("p", { role: "alert", className: "error" }, error), init.r.demo ? /* @__PURE__ */ React2.createElement("button", { className: "go-add", onClick: () => newGroup() }, "\u62C9\u4E00\u4E2A\u672C\u673A\u7FA4") : /* @__PURE__ */ React2.createElement("button", { className: "go-add", disabled: !!waiting || (room || init.r).paused, onClick: () => act("stop", { room: init.r.id }).then((ok) => {
    if (ok) close();
  }) }, "\u5168\u90E8\u6682\u505C"))));
}
var inject = ["slots", "layout"];
function apply(ctx) {
  ctx.slots.inject("main", () => ctx.slots.register({ name: "main", key: "local-hive" }, () => /* @__PURE__ */ React2.createElement(Panel, { exit: () => ctx.layout.selectPanel(null) })));
  ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({ name: "sidebar.panellist", id: "local-hive", order: 16, label: "\u8702\u5DE2" }, ({ size }) => /* @__PURE__ */ React2.createElement(I, { k: "hive", size })));
}

return module.exports}})
