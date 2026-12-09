/* ============================================================
   org-creatives.js  —  "Creatives to share" for the Biz Tool tab (Partner / Relationship Manager)

   HOW TO INSTALL: save next to index.html and add ONE line just before </body>, after org-extra.js:
       <script src="org-creatives.js"></script>
   (org-extra.js in this delivery already calls the hook this file provides.) Replace sw.js so phones pick up the update.

   What it adds at the bottom of the Biz Tool tab:
     * ready post images (1080 x 1080) for each loan type, plus two recruiting posters for people who can add team members
     * each image carries the person's name, optionally their mobile, a link and a QR code in a band at the bottom
     * per image the person picks which link is shown: the customer link (enquiries are recorded under them)
       or the recruit link (the team demo, so a new partner joins under them)
     * Share (WhatsApp, Instagram, anywhere), Download, and a ready caption with the link to copy
   Images are drawn on the phone; nothing is uploaded. No loan rates or income promises appear on any image.

   The QR code maker is the MIT-licensed "QRCode for JavaScript" by Kazuhiko Arase (www.d-project.com),
   copied in below so it works offline. "QR Code" is a registered trademark of DENSO WAVE INCORPORATED.
   ============================================================ */
(function () {
  /* ---- QR code maker (MIT, Kazuhiko Arase) ---- */
  var QRC = (function () {
    var __m = {};
    function require(p) { return __m[p.replace('./', '')]; }
    __m['QRMode'] = (function () { var module = { exports: {} };
module.exports = {
    MODE_NUMBER :       1 << 0,
    MODE_ALPHA_NUM :    1 << 1,
    MODE_8BIT_BYTE :    1 << 2,
    MODE_KANJI :        1 << 3
};

    return module.exports; })();
    __m['QRErrorCorrectLevel'] = (function () { var module = { exports: {} };
module.exports = {
	L : 1,
	M : 0,
	Q : 3,
	H : 2
};


    return module.exports; })();
    __m['QRMath'] = (function () { var module = { exports: {} };
var QRMath = {

	glog : function(n) {
	
		if (n < 1) {
			throw new Error("glog(" + n + ")");
		}
		
		return QRMath.LOG_TABLE[n];
	},
	
	gexp : function(n) {
	
		while (n < 0) {
			n += 255;
		}
	
		while (n >= 256) {
			n -= 255;
		}
	
		return QRMath.EXP_TABLE[n];
	},
	
	EXP_TABLE : new Array(256),
	
	LOG_TABLE : new Array(256)

};
	
for (var i = 0; i < 8; i++) {
	QRMath.EXP_TABLE[i] = 1 << i;
}
for (var i = 8; i < 256; i++) {
	QRMath.EXP_TABLE[i] = QRMath.EXP_TABLE[i - 4]
		^ QRMath.EXP_TABLE[i - 5]
		^ QRMath.EXP_TABLE[i - 6]
		^ QRMath.EXP_TABLE[i - 8];
}
for (var i = 0; i < 255; i++) {
	QRMath.LOG_TABLE[QRMath.EXP_TABLE[i] ] = i;
}

module.exports = QRMath;

    return module.exports; })();
    __m['QRMaskPattern'] = (function () { var module = { exports: {} };
module.exports = {
	PATTERN000 : 0,
	PATTERN001 : 1,
	PATTERN010 : 2,
	PATTERN011 : 3,
	PATTERN100 : 4,
	PATTERN101 : 5,
	PATTERN110 : 6,
	PATTERN111 : 7
};

    return module.exports; })();
    __m['QRPolynomial'] = (function () { var module = { exports: {} };
var QRMath = require('./QRMath');

function QRPolynomial(num, shift) {
	if (num.length === undefined) {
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

	get : function(index) {
		return this.num[index];
	},
	
	getLength : function() {
		return this.num.length;
	},
	
	multiply : function(e) {
	
		var num = new Array(this.getLength() + e.getLength() - 1);
	
		for (var i = 0; i < this.getLength(); i++) {
			for (var j = 0; j < e.getLength(); j++) {
				num[i + j] ^= QRMath.gexp(QRMath.glog(this.get(i) ) + QRMath.glog(e.get(j) ) );
			}
		}
	
		return new QRPolynomial(num, 0);
	},
	
	mod : function(e) {
	
		if (this.getLength() - e.getLength() < 0) {
			return this;
		}
	
		var ratio = QRMath.glog(this.get(0) ) - QRMath.glog(e.get(0) );
	
		var num = new Array(this.getLength() );
		
		for (var i = 0; i < this.getLength(); i++) {
			num[i] = this.get(i);
		}
		
		for (var x = 0; x < e.getLength(); x++) {
			num[x] ^= QRMath.gexp(QRMath.glog(e.get(x) ) + ratio);
		}
	
		// recursive call
		return new QRPolynomial(num, 0).mod(e);
	}
};

module.exports = QRPolynomial;

    return module.exports; })();
    __m['QRUtil'] = (function () { var module = { exports: {} };
var QRMode = require('./QRMode');
var QRPolynomial = require('./QRPolynomial');
var QRMath = require('./QRMath');
var QRMaskPattern = require('./QRMaskPattern');

var QRUtil = {

    PATTERN_POSITION_TABLE : [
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

    G15 : (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | (1 << 0),
    G18 : (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | (1 << 0),
    G15_MASK : (1 << 14) | (1 << 12) | (1 << 10)    | (1 << 4) | (1 << 1),

    getBCHTypeInfo : function(data) {
        var d = data << 10;
        while (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G15) >= 0) {
            d ^= (QRUtil.G15 << (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G15) ) );    
        }
        return ( (data << 10) | d) ^ QRUtil.G15_MASK;
    },

    getBCHTypeNumber : function(data) {
        var d = data << 12;
        while (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G18) >= 0) {
            d ^= (QRUtil.G18 << (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G18) ) );    
        }
        return (data << 12) | d;
    },

    getBCHDigit : function(data) {

        var digit = 0;

        while (data !== 0) {
            digit++;
            data >>>= 1;
        }

        return digit;
    },

    getPatternPosition : function(typeNumber) {
        return QRUtil.PATTERN_POSITION_TABLE[typeNumber - 1];
    },

    getMask : function(maskPattern, i, j) {
        
        switch (maskPattern) {
            
        case QRMaskPattern.PATTERN000 : return (i + j) % 2 === 0;
        case QRMaskPattern.PATTERN001 : return i % 2 === 0;
        case QRMaskPattern.PATTERN010 : return j % 3 === 0;
        case QRMaskPattern.PATTERN011 : return (i + j) % 3 === 0;
        case QRMaskPattern.PATTERN100 : return (Math.floor(i / 2) + Math.floor(j / 3) ) % 2 === 0;
        case QRMaskPattern.PATTERN101 : return (i * j) % 2 + (i * j) % 3 === 0;
        case QRMaskPattern.PATTERN110 : return ( (i * j) % 2 + (i * j) % 3) % 2 === 0;
        case QRMaskPattern.PATTERN111 : return ( (i * j) % 3 + (i + j) % 2) % 2 === 0;

        default :
            throw new Error("bad maskPattern:" + maskPattern);
        }
    },

    getErrorCorrectPolynomial : function(errorCorrectLength) {

        var a = new QRPolynomial([1], 0);

        for (var i = 0; i < errorCorrectLength; i++) {
            a = a.multiply(new QRPolynomial([1, QRMath.gexp(i)], 0) );
        }

        return a;
    },

    getLengthInBits : function(mode, type) {

        if (1 <= type && type < 10) {

            // 1 - 9

            switch(mode) {
            case QRMode.MODE_NUMBER     : return 10;
            case QRMode.MODE_ALPHA_NUM  : return 9;
            case QRMode.MODE_8BIT_BYTE  : return 8;
            case QRMode.MODE_KANJI      : return 8;
            default :
                throw new Error("mode:" + mode);
            }

        } else if (type < 27) {

            // 10 - 26

            switch(mode) {
            case QRMode.MODE_NUMBER     : return 12;
            case QRMode.MODE_ALPHA_NUM  : return 11;
            case QRMode.MODE_8BIT_BYTE  : return 16;
            case QRMode.MODE_KANJI      : return 10;
            default :
                throw new Error("mode:" + mode);
            }

        } else if (type < 41) {

            // 27 - 40

            switch(mode) {
            case QRMode.MODE_NUMBER     : return 14;
            case QRMode.MODE_ALPHA_NUM  : return 13;
            case QRMode.MODE_8BIT_BYTE  : return 16;
            case QRMode.MODE_KANJI      : return 12;
            default :
                throw new Error("mode:" + mode);
            }

        } else {
            throw new Error("type:" + type);
        }
    },

    getLostPoint : function(qrCode) {
        
        var moduleCount = qrCode.getModuleCount();
        var lostPoint = 0;
        var row = 0; 
        var col = 0;

        
        // LEVEL1
        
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

                        if (dark === qrCode.isDark(row + r, col + c) ) {
                            sameCount++;
                        }
                    }
                }

                if (sameCount > 5) {
                    lostPoint += (3 + sameCount - 5);
                }
            }
        }

        // LEVEL2

        for (row = 0; row < moduleCount - 1; row++) {
            for (col = 0; col < moduleCount - 1; col++) {
                var count = 0;
                if (qrCode.isDark(row,     col    ) ) count++;
                if (qrCode.isDark(row + 1, col    ) ) count++;
                if (qrCode.isDark(row,     col + 1) ) count++;
                if (qrCode.isDark(row + 1, col + 1) ) count++;
                if (count === 0 || count === 4) {
                    lostPoint += 3;
                }
            }
        }

        // LEVEL3

        for (row = 0; row < moduleCount; row++) {
            for (col = 0; col < moduleCount - 6; col++) {
                if (qrCode.isDark(row, col) && 
                        !qrCode.isDark(row, col + 1) && 
                         qrCode.isDark(row, col + 2) && 
                         qrCode.isDark(row, col + 3) && 
                         qrCode.isDark(row, col + 4) && 
                        !qrCode.isDark(row, col + 5) && 
                         qrCode.isDark(row, col + 6) ) {
                    lostPoint += 40;
                }
            }
        }

        for (col = 0; col < moduleCount; col++) {
            for (row = 0; row < moduleCount - 6; row++) {
                if (qrCode.isDark(row, col) &&
                        !qrCode.isDark(row + 1, col) &&
                         qrCode.isDark(row + 2, col) &&
                         qrCode.isDark(row + 3, col) &&
                         qrCode.isDark(row + 4, col) &&
                        !qrCode.isDark(row + 5, col) &&
                         qrCode.isDark(row + 6, col) ) {
                    lostPoint += 40;
                }
            }
        }

        // LEVEL4
        
        var darkCount = 0;

        for (col = 0; col < moduleCount; col++) {
            for (row = 0; row < moduleCount; row++) {
                if (qrCode.isDark(row, col) ) {
                    darkCount++;
                }
            }
        }
        
        var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
        lostPoint += ratio * 10;

        return lostPoint;       
    }

};

module.exports = QRUtil;

    return module.exports; })();
    __m['QR8bitByte'] = (function () { var module = { exports: {} };
var QRMode = require('./QRMode');

function QR8bitByte(data) {
	this.mode = QRMode.MODE_8BIT_BYTE;
	this.data = data;
}

QR8bitByte.prototype = {

	getLength : function() {
		return this.data.length;
	},
	
	write : function(buffer) {
		for (var i = 0; i < this.data.length; i++) {
			// not JIS ...
			buffer.put(this.data.charCodeAt(i), 8);
		}
	}
};

module.exports = QR8bitByte;

    return module.exports; })();
    __m['QRRSBlock'] = (function () { var module = { exports: {} };
var QRErrorCorrectLevel = require('./QRErrorCorrectLevel');

function QRRSBlock(totalCount, dataCount) {
	this.totalCount = totalCount;
	this.dataCount  = dataCount;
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
	
	if (rsBlock === undefined) {
		throw new Error("bad rs block @ typeNumber:" + typeNumber + "/errorCorrectLevel:" + errorCorrectLevel);
	}

	var length = rsBlock.length / 3;
	
	var list = [];
	
	for (var i = 0; i < length; i++) {

		var count = rsBlock[i * 3 + 0];
		var totalCount = rsBlock[i * 3 + 1];
		var dataCount  = rsBlock[i * 3 + 2];

		for (var j = 0; j < count; j++) {
			list.push(new QRRSBlock(totalCount, dataCount) );	
		}
	}
	
	return list;
};

QRRSBlock.getRsBlockTable = function(typeNumber, errorCorrectLevel) {

	switch(errorCorrectLevel) {
	case QRErrorCorrectLevel.L :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
	case QRErrorCorrectLevel.M :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
	case QRErrorCorrectLevel.Q :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
	case QRErrorCorrectLevel.H :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
	default :
		return undefined;
	}
};

module.exports = QRRSBlock;

    return module.exports; })();
    __m['QRBitBuffer'] = (function () { var module = { exports: {} };
function QRBitBuffer() {
	this.buffer = [];
	this.length = 0;
}

QRBitBuffer.prototype = {

	get : function(index) {
		var bufIndex = Math.floor(index / 8);
		return ( (this.buffer[bufIndex] >>> (7 - index % 8) ) & 1) == 1;
	},
	
	put : function(num, length) {
		for (var i = 0; i < length; i++) {
			this.putBit( ( (num >>> (length - i - 1) ) & 1) == 1);
		}
	},
	
	getLengthInBits : function() {
		return this.length;
	},
	
	putBit : function(bit) {
	
		var bufIndex = Math.floor(this.length / 8);
		if (this.buffer.length <= bufIndex) {
			this.buffer.push(0);
		}
	
		if (bit) {
			this.buffer[bufIndex] |= (0x80 >>> (this.length % 8) );
		}
	
		this.length++;
	}
};

module.exports = QRBitBuffer;

    return module.exports; })();
    __m['index'] = (function () { var module = { exports: {} };
//---------------------------------------------------------------------
// QRCode for JavaScript
//
// Copyright (c) 2009 Kazuhiko Arase
//
// URL: http://www.d-project.com/
//
// Licensed under the MIT license:
//   http://www.opensource.org/licenses/mit-license.php
//
// The word "QR Code" is registered trademark of 
// DENSO WAVE INCORPORATED
//   http://www.denso-wave.com/qrcode/faqpatent-e.html
//
//---------------------------------------------------------------------
// Modified to work in node for this project (and some refactoring)
//---------------------------------------------------------------------

var QR8bitByte = require('./QR8bitByte');
var QRUtil = require('./QRUtil');
var QRPolynomial = require('./QRPolynomial');
var QRRSBlock = require('./QRRSBlock');
var QRBitBuffer = require('./QRBitBuffer');

function QRCode(typeNumber, errorCorrectLevel) {
	this.typeNumber = typeNumber;
	this.errorCorrectLevel = errorCorrectLevel;
	this.modules = null;
	this.moduleCount = 0;
	this.dataCache = null;
	this.dataList = [];
}

QRCode.prototype = {
	
	addData : function(data) {
		var newData = new QR8bitByte(data);
		this.dataList.push(newData);
		this.dataCache = null;
	},
	
	isDark : function(row, col) {
		if (row < 0 || this.moduleCount <= row || col < 0 || this.moduleCount <= col) {
			throw new Error(row + "," + col);
		}
		return this.modules[row][col];
	},

	getModuleCount : function() {
		return this.moduleCount;
	},
	
	make : function() {
		// Calculate automatically typeNumber if provided is < 1
		if (this.typeNumber < 1 ){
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
					buffer.put(data.getLength(), QRUtil.getLengthInBits(data.mode, typeNumber) );
					data.write(buffer);
				}
				if (buffer.getLengthInBits() <= totalDataCount * 8)
					break;
			}
			this.typeNumber = typeNumber;
		}
		this.makeImpl(false, this.getBestMaskPattern() );
	},
	
	makeImpl : function(test, maskPattern) {
		
		this.moduleCount = this.typeNumber * 4 + 17;
		this.modules = new Array(this.moduleCount);
		
		for (var row = 0; row < this.moduleCount; row++) {
			
			this.modules[row] = new Array(this.moduleCount);
			
			for (var col = 0; col < this.moduleCount; col++) {
				this.modules[row][col] = null;//(col + row) % 3;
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

	setupPositionProbePattern : function(row, col)  {
		
		for (var r = -1; r <= 7; r++) {
			
			if (row + r <= -1 || this.moduleCount <= row + r) continue;
			
			for (var c = -1; c <= 7; c++) {
				
				if (col + c <= -1 || this.moduleCount <= col + c) continue;
				
				if ( (0 <= r && r <= 6 && (c === 0 || c === 6) ) || 
                     (0 <= c && c <= 6 && (r === 0 || r === 6) ) || 
                     (2 <= r && r <= 4 && 2 <= c && c <= 4) ) {
					this.modules[row + r][col + c] = true;
				} else {
					this.modules[row + r][col + c] = false;
				}
			}		
		}		
	},
	
	getBestMaskPattern : function() {
	
		var minLostPoint = 0;
		var pattern = 0;
	
		for (var i = 0; i < 8; i++) {
			
			this.makeImpl(true, i);
	
			var lostPoint = QRUtil.getLostPoint(this);
	
			if (i === 0 || minLostPoint >  lostPoint) {
				minLostPoint = lostPoint;
				pattern = i;
			}
		}
	
		return pattern;
	},
	
	createMovieClip : function(target_mc, instance_name, depth) {
	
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

	setupTimingPattern : function() {
		
		for (var r = 8; r < this.moduleCount - 8; r++) {
			if (this.modules[r][6] !== null) {
				continue;
			}
			this.modules[r][6] = (r % 2 === 0);
		}
	
		for (var c = 8; c < this.moduleCount - 8; c++) {
			if (this.modules[6][c] !== null) {
				continue;
			}
			this.modules[6][c] = (c % 2 === 0);
		}
	},
	
	setupPositionAdjustPattern : function() {
	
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
					
						if (Math.abs(r) === 2 || 
                            Math.abs(c) === 2 ||
                            (r === 0 && c === 0) ) {
							this.modules[row + r][col + c] = true;
						} else {
							this.modules[row + r][col + c] = false;
						}
					}
				}
			}
		}
	},
	
	setupTypeNumber : function(test) {
	
		var bits = QRUtil.getBCHTypeNumber(this.typeNumber);
        var mod;
	
		for (var i = 0; i < 18; i++) {
			mod = (!test && ( (bits >> i) & 1) === 1);
			this.modules[Math.floor(i / 3)][i % 3 + this.moduleCount - 8 - 3] = mod;
		}
	
		for (var x = 0; x < 18; x++) {
			mod = (!test && ( (bits >> x) & 1) === 1);
			this.modules[x % 3 + this.moduleCount - 8 - 3][Math.floor(x / 3)] = mod;
		}
	},
	
	setupTypeInfo : function(test, maskPattern) {
	
		var data = (this.errorCorrectLevel << 3) | maskPattern;
		var bits = QRUtil.getBCHTypeInfo(data);
        var mod;
	
		// vertical		
		for (var v = 0; v < 15; v++) {
	
			mod = (!test && ( (bits >> v) & 1) === 1);
	
			if (v < 6) {
				this.modules[v][8] = mod;
			} else if (v < 8) {
				this.modules[v + 1][8] = mod;
			} else {
				this.modules[this.moduleCount - 15 + v][8] = mod;
			}
		}
	
		// horizontal
		for (var h = 0; h < 15; h++) {
	
			mod = (!test && ( (bits >> h) & 1) === 1);
			
			if (h < 8) {
				this.modules[8][this.moduleCount - h - 1] = mod;
			} else if (h < 9) {
				this.modules[8][15 - h - 1 + 1] = mod;
			} else {
				this.modules[8][15 - h - 1] = mod;
			}
		}
	
		// fixed module
		this.modules[this.moduleCount - 8][8] = (!test);
	
	},
	
	mapData : function(data, maskPattern) {
		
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
							dark = ( ( (data[byteIndex] >>> bitIndex) & 1) === 1);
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

QRCode.PAD0 = 0xEC;
QRCode.PAD1 = 0x11;

QRCode.createData = function(typeNumber, errorCorrectLevel, dataList) {
	
	var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectLevel);
	
	var buffer = new QRBitBuffer();
	
	for (var i = 0; i < dataList.length; i++) {
		var data = dataList[i];
		buffer.put(data.mode, 4);
		buffer.put(data.getLength(), QRUtil.getLengthInBits(data.mode, typeNumber) );
		data.write(buffer);
	}

	// calc num max data.
	var totalDataCount = 0;
	for (var x = 0; x < rsBlocks.length; x++) {
		totalDataCount += rsBlocks[x].dataCount;
	}

	if (buffer.getLengthInBits() > totalDataCount * 8) {
		throw new Error("code length overflow. (" + 
            buffer.getLengthInBits() + 
            ">" +  
            totalDataCount * 8 + 
            ")");
	}

	// end code
	if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
		buffer.put(0, 4);
	}

	// padding
	while (buffer.getLengthInBits() % 8 !== 0) {
		buffer.putBit(false);
	}

	// padding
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
			dcdata[r][i] = 0xff & buffer.buffer[i + offset];
		}
		offset += dcCount;
		
		var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
		var rawPoly = new QRPolynomial(dcdata[r], rsPoly.getLength() - 1);

		var modPoly = rawPoly.mod(rsPoly);
		ecdata[r] = new Array(rsPoly.getLength() - 1);
		for (var x = 0; x < ecdata[r].length; x++) {
            var modIndex = x + modPoly.getLength() - ecdata[r].length;
			ecdata[r][x] = (modIndex >= 0)? modPoly.get(modIndex) : 0;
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

module.exports = QRCode;

    return module.exports; })();
    return __m['index'];
  })();
  function qrMatrix(text) {
    var q = new QRC(-1, 0); q.addData(text); q.make();
    var n = q.getModuleCount(), m = [];
    for (var r = 0; r < n; r++) { m.push([]); for (var c = 0; c < n; c++) m[r].push(q.isDark(r, c)); }
    return m;
  }

  /* ---------------- the posters ---------------- */
  var LOAN_NOTE = 'Loans are subject to lender approval. Terms apply.';
  var TEAM_NOTE = 'Earnings depend on loans actually disbursed and are not guaranteed.';
  var TPL = [
    { id: 'pl', kind: 'loan', icon: '💸', title: 'Personal Loan', head: ['Need money', 'quickly?'], sub: 'Personal loan guidance made simple', pts: ['Check your eligibility in minutes', 'Compare offers from multiple lenders', 'Upload documents on your phone'], cta: 'Check eligibility', c1: '#0B1A38', c2: '#1B3A78',
      cap: '💸 Need a personal loan? Check your eligibility in minutes and compare offers from multiple lenders. Documents can be uploaded from your phone.' },
    { id: 'bl', kind: 'loan', icon: '🏪', title: 'Business Loan', head: ['Grow your', 'business'], sub: 'Funding support for shops, firms and companies', pts: ['Simple eligibility check', 'Matched with suitable lenders', 'Track your application online'], cta: 'Check eligibility', c1: '#0F2A2A', c2: '#1F5E57',
      cap: '🏪 Planning to grow your business? Check your loan eligibility, get matched with suitable lenders and track your application online.' },
    { id: 'hl', kind: 'loan', icon: '🏡', title: 'Home Loan', head: ['Your dream', 'home starts here'], sub: 'Guidance for buying, building or renovating', pts: ['Know your eligibility first', 'Compare lenders in one place', 'Support till the loan is disbursed'], cta: 'Check eligibility', c1: '#241538', c2: '#4B2F7A',
      cap: '🏡 Buying, building or renovating a home? Know your eligibility first, compare lenders in one place and get support till your loan is disbursed.' },
    { id: 'lap', kind: 'loan', icon: '🏢', title: 'Loan Against Property', head: ['Make your property', 'work for you'], sub: 'Funds against your residential or commercial property', pts: ['Free eligibility check', 'Guidance on documents', 'Support till disbursal'], cta: 'Check eligibility', c1: '#2B1B10', c2: '#6B4423',
      cap: '🏢 Need funds for a big goal? Explore a loan against your property. Check eligibility for free and get guidance till disbursal.' },
    { id: 'wc', kind: 'loan', icon: '🏢', title: 'Working Capital', head: ['Working capital', 'against property'], sub: 'Up to 150% of your property value', pts: ['Funds for your business needs', 'Free eligibility check', 'Guidance till disbursal'], cta: 'Check eligibility', c1: '#2B1B10', c2: '#8A5A2B',
      cap: '🏢 Need working capital for your business? Explore funding against your property, up to 150% of property value. Check eligibility for free.' },
    { id: 'il', kind: 'loan', page: 'instant.html', icon: '⚡', title: 'Instant Loan', head: ['Instant loan', 'up to ₹2 lakh'], sub: 'Personal, business and startup loans', pts: ['Simple form, name, mobile and email', 'See lenders and apply on their page', 'Quick and paperless'], cta: 'See lenders', c1: '#0B2A3A', c2: '#1B7A8C',
      cap: '⚡ Need up to ₹2 lakh quickly? See instant loan options for personal, business and startup needs and apply in minutes.' },
    { id: 'cc', kind: 'loan', page: 'cards.html', icon: '💳', title: 'Credit Card', head: ['Find the right', 'credit card'], sub: 'Cards from leading banks, in one place', pts: ['Pick a bank, see its cards', 'Apply on the bank\'s page', 'Simple and quick'], cta: 'Choose a card', c1: '#1A1030', c2: '#6B2F8F',
      cap: '💳 Looking for a credit card? Pick your bank, see its cards and apply in minutes.' },
    { id: 'rp', kind: 'team', icon: '🤝', title: 'Earn with us (recruit)', head: ['Earn on every', 'loan you refer'], sub: 'Become a Vast My Wealth partner', pts: ['Free app to track customers and earnings', 'Learn how a team earns, with a live demo', 'Join in minutes'], cta: 'See the demo & join', c1: '#2A1F08', c2: '#7A5A14', note: TEAM_NOTE,
      cap: '🤝 Want to earn by helping people get loans? Join Vast My Wealth as a partner. See how it works, with a live demo, and join in minutes.' },
    { id: 'rt', kind: 'team', icon: '📈', title: 'Build a team (recruit)', head: ['Build a team,', 'grow with us'], sub: 'Rank-based growth in the Vast My Wealth network', pts: ['See how a team earns before you join', 'Add your own people inside the app', 'Your progress tracked automatically'], cta: 'See the demo & join', c1: '#1A1030', c2: '#5A2F8F', note: TEAM_NOTE,
      cap: '📈 Looking to build something of your own? See how a team earns in the Vast My Wealth network, with a live demo, then join.' }
  ];

  var CZ = { link: {}, showMobile: true };

  function links() {
    var code = ME && ME.seat && ME.seat.code, out = { loan: ME && ME.referralLink || '', team: '' };
    if (code) out.team = location.href.replace(/[#?].*$/, '').replace(/[^\/]*$/, '') + 'team-demo.html?ref=' + encodeURIComponent(code);
    return out;
  }
  function shortLink(u) { return String(u || '').replace(/^https?:\/\//, '').replace(/\/$/, ''); }

  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function fit(ctx, text, maxW, size, weight, min) {
    var s = size; ctx.font = weight + ' ' + s + 'px Inter, system-ui, Arial, sans-serif';
    while (ctx.measureText(text).width > maxW && s > (min || 18)) { s -= 2; ctx.font = weight + ' ' + s + 'px Inter, system-ui, Arial, sans-serif'; }
    return s;
  }
  function wrap(ctx, text, maxW) {
    var words = String(text).split(/\s+/), lines = [], cur = '';
    words.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; });
    if (cur) lines.push(cur); return lines;
  }

  function draw(canvas, t, o) {
    var W = 1080, H = 1080, ctx = canvas.getContext('2d'), F = 'Inter, system-ui, Arial, sans-serif';
    canvas.width = W; canvas.height = H;
    var g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, t.c1); g.addColorStop(1, t.c2);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // soft shapes
    ctx.globalAlpha = .08; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(W - 120, 170, 260, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(60, 640, 190, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    // brand
    ctx.fillStyle = '#D9A94E'; ctx.font = '800 34px ' + F; ctx.textBaseline = 'alphabetic'; ctx.fillText('VAST MY WEALTH', 70, 100);
    ctx.fillRect(70, 118, 120, 5);
    ctx.font = '120px ' + F; ctx.textAlign = 'right'; ctx.fillText(t.icon, W - 70, 150); ctx.textAlign = 'left';
    // headline
    ctx.fillStyle = '#fff'; var y = 250, hs = 98;
    t.head.forEach(function (l) { hs = Math.min(hs, fit(ctx, l, W - 140, 98, 800, 60)); });
    ctx.font = '800 ' + hs + 'px ' + F;
    t.head.forEach(function (l) { ctx.fillText(l, 70, y); y += hs + 8; });
    // sub
    y += 10; ctx.fillStyle = '#D9A94E'; ctx.font = '600 38px ' + F;
    wrap(ctx, t.sub, W - 140).slice(0, 2).forEach(function (l) { ctx.fillText(l, 70, y); y += 48; });
    // points
    y += 24; ctx.fillStyle = '#fff';
    t.pts.forEach(function (p) {
      ctx.fillStyle = '#D9A94E'; ctx.beginPath(); ctx.arc(92, y - 11, 17, 0, 7); ctx.fill();
      ctx.strokeStyle = t.c1; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(84, y - 11); ctx.lineTo(90, y - 4); ctx.lineTo(101, y - 19); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = '500 36px ' + F; fit(ctx, p, W - 220, 36, 500, 24); ctx.fillText(p, 128, y); y += 58;
    });
    // CTA pill
    y += 20; ctx.font = "800 38px " + F; var cw = ctx.measureText(t.cta + '  →').width + 80;
    ctx.fillStyle = '#D9A94E'; rr(ctx, 70, y - 48, cw, 76, 38); ctx.fill();
    ctx.fillStyle = '#0B1A38'; ctx.fillText(t.cta + '  →', 110, y + 2);
    // small note
    ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.font = '400 24px ' + F;
    var note = t.note || LOAN_NOTE; fit(ctx, note, W - 140, 24, 400, 16); ctx.fillText(note, 70, 800);
    // bottom band
    var bh = 250, by = H - bh;
    ctx.fillStyle = '#fff'; ctx.fillRect(0, by, W, bh);
    ctx.fillStyle = '#D9A94E'; ctx.fillRect(0, by, W, 8);
    var qs = 190, qx = W - 70 - qs, qy = by + 30;
    var tx = 70, tw = qx - tx - 30;
    ctx.fillStyle = '#0B1A38'; fit(ctx, o.name, tw, 46, 800, 26); ctx.fillText(o.name, tx, by + 82);
    ctx.fillStyle = '#4A5568'; ctx.font = '500 28px ' + F;
    var line2 = 'Vast My Wealth partner' + (o.mobile ? '  ·  ' + o.mobile : ''); fit(ctx, line2, tw, 28, 500, 18); ctx.fillText(line2, tx, by + 124);
    ctx.fillStyle = '#0B1A38'; var lk = shortLink(o.link); fit(ctx, lk, tw, 30, 700, 14); ctx.fillText(lk, tx, by + 176);
    ctx.fillStyle = '#8A94A6'; ctx.font = '400 20px ' + F; ctx.fillText('Vast Wealth Advisors Pvt Ltd · scan or tap the link', tx, by + 216);
    // QR
    try {
      var m = qrMatrix(o.link), n = m.length, quiet = 2, cell = qs / (n + quiet * 2);
      ctx.fillStyle = '#fff'; ctx.fillRect(qx, qy, qs, qs); ctx.fillStyle = '#0B1A38';
      for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (m[r][c]) ctx.fillRect(Math.round(qx + (c + quiet) * cell), Math.round(qy + (r + quiet) * cell), Math.ceil(cell), Math.ceil(cell));
    } catch (e) { /* the link text still shows */ }
  }

  function caption(t, o) { return t.cap + '\n\n👉 ' + o.link + '\n\n— ' + o.name + ', Vast My Wealth\n' + (t.note || LOAN_NOTE); }

  function info(t) {
    var L = links(), key = CZ.link[t.id] || (t.kind === 'loan' ? 'loan' : 'team');
    if (!L[key]) key = L.loan ? 'loan' : 'team';
    var seat = (ME && ME.seat) || {}, mob = (SESS && SESS.mobile) || seat.mobile || '';
    var lk = L[key];
    var LP = { pl: 'PL', bl: 'BL', hl: 'HL', lap: 'LAP', wc: 'WC' };   // the picture's loan is pre-selected on the apply page
    if (key === 'loan' && LP[t.id] && lk) lk += (lk.indexOf('?') === -1 ? '?' : '&') + 'loan=' + LP[t.id];
    if (key === 'loan' && t.page && L.loan) {   // Instant Loan / Credit Card posters point at their own page, carrying the same ref
      lk = L.loan.split('#')[0].split('?')[0].replace(/[^\/]*$/, '') + t.page + (/[?&]ref=([^&]+)/.test(L.loan) ? '?ref=' + RegExp.$1 : '');
    }
    return { name: seat.name || (SESS && SESS.name) || 'Vast My Wealth', mobile: CZ.showMobile && mob ? mob : '', link: lk, key: key };
  }

  function canBlob(canvas) { return new Promise(function (res) { canvas.toBlob(res, 'image/png'); }); }

  function render() {
    var box = document.getElementById('xCreatives'); if (!box) return;
    var L = links(), canTeam = (ME && ME.canRecruit || []).length > 0 && L.team;
    var list = TPL.filter(function (t) { return t.kind === 'loan' ? !!L.loan : !!canTeam; });
    box.innerHTML = '<div class="sec">Creatives to share</div>' +
      '<div class="card"><div class="sub" style="margin-bottom:8px">Ready posts for WhatsApp status, Instagram and Facebook. Each one carries your name and a link with a QR code, so enquiries come to you. Choose the link under each picture.</div>' +
      '<label class="chk"><input type="checkbox" id="xcMob"' + (CZ.showMobile ? ' checked' : '') + '><span>Show my mobile number on the pictures</span></label></div>' +
      list.map(function (t) {
        var kind = t.kind === 'loan' ? 'loan' : 'team', cur = info(t).key;
        return '<div class="card" data-xc="' + t.id + '"><div class="name" style="margin-bottom:6px">' + esc(t.title) + '</div>' +
          '<canvas style="width:100%;border-radius:10px;display:block;background:#0B1A38" data-xcv="' + t.id + '"></canvas>' +
          '<div class="sub" style="margin:8px 0 4px">Link on this picture</div><div class="acts" style="margin:0 0 8px">' +
          (L.loan ? '<button class="btn btn-sm ' + (cur === 'loan' ? 'btn-gold' : 'btn-line') + '" data-xclink="loan" data-id="' + t.id + '">Customers</button>' : '') +
          (canTeam ? '<button class="btn btn-sm ' + (cur === 'team' ? 'btn-gold' : 'btn-line') + '" data-xclink="team" data-id="' + t.id + '">Recruit a partner</button>' : '') +
          '</div><div class="acts"><button class="btn btn-gold btn-sm" data-xcshare="' + t.id + '">Share</button><button class="btn btn-line btn-sm" data-xcdl="' + t.id + '">Download</button><button class="btn btn-line btn-sm" data-xccap="' + t.id + '">Copy caption</button></div></div>';
      }).join('');
    list.forEach(function (t) { paint(t); });
  }
  function byId(id) { return TPL.filter(function (t) { return t.id === id; })[0]; }
  function paint(t) { var cv = document.querySelector('canvas[data-xcv="' + t.id + '"]'); if (cv) draw(cv, t, info(t)); }
  function copy(txt) {
    try { return navigator.clipboard.writeText(txt).then(function () { toast('Caption copied'); }, function () { prompt('Copy this caption', txt); }); } catch (e) { prompt('Copy this caption', txt); }
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-xclink],[data-xcshare],[data-xcdl],[data-xccap]');
    if (!b || !document.getElementById('xCreatives')) return;
    var id, t;
    if (b.hasAttribute('data-xclink')) {
      id = b.getAttribute('data-id'); t = byId(id); CZ.link[id] = b.getAttribute('data-xclink'); render(); return;
    }
    id = b.getAttribute('data-xcshare') || b.getAttribute('data-xcdl') || b.getAttribute('data-xccap'); t = byId(id); if (!t) return;
    var o = info(t);
    if (b.hasAttribute('data-xccap')) { copy(caption(t, o)); return; }
    var cv = document.querySelector('canvas[data-xcv="' + id + '"]');
    canBlob(cv).then(function (blob) {
      if (!blob) return toast('Could not make the picture', true);
      var name = 'vast-my-wealth-' + t.id + '.png';
      if (b.hasAttribute('data-xcshare')) {
        var file; try { file = new File([blob], name, { type: 'image/png' }); } catch (er) { file = null; }
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator.share({ files: [file], text: caption(t, o) }).catch(function () {}); return;
        }
        copy(caption(t, o));
        toast('Sharing pictures is not supported here. Caption copied; use Download for the picture.');
        return;
      }
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500); toast('Picture saved');
    });
  });
  document.addEventListener('change', function (e) {
    if (e.target && e.target.id === 'xcMob') { CZ.showMobile = e.target.checked; render(); }
  });

  // called by org-extra.js after the Biz Tool tab has been drawn
  window.vmwBizExtra = function () {
    var main = document.getElementById('main'); if (!main || document.getElementById('xCreatives')) return;
    var box = document.createElement('div'); box.id = 'xCreatives'; main.appendChild(box);
    render();
  };
})();
