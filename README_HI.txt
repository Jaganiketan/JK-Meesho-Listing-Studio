JK Meesho Listing Studio — Website v0.2

यह WEBSITE-FIRST mobile-friendly prototype है।

शुरुआत:
1. ZIP extract करें।
2. index.html खोलें। बेहतर PWA install/offline अनुभव के लिए इसे HTTPS static hosting पर चलाना होगा।
3. Products tab में नया प्रोडक्ट जोड़ें। अधिकतम 4 images, product details, price, stock और size chart सेव करें।
4. Templates tab में template नाम और category सेव करें।
5. Backup बटन से JSON backup डाउनलोड करें। Backup बटन को दो बार दबाकर restore चुन सकते हैं।

डेटा:
- v0.2 डेटा उसी browser/device के localStorage में रहता है। Browser data clear करने पर हट सकता है। नियमित backup लें।
- यह अभी cloud sync या multi-device database नहीं है।

Meesho integration:
- Direct Listing अभी सक्रिय नहीं है। आधिकारिक/अधिकृत Meesho catalog API या partner authorization सत्यापित होना बाकी है।
- Panel Fallback अगला development phase है। यह build अभी Meesho पर कोई data submit नहीं करता।
- Password/OTP न डालें।

Legacy references:
legacy_reference/ में पहले दिए गए v3.30 size-price engine, v1.4.9 common engine, v3.26 content और पिछली build के notes reference के लिए रखे गए हैं। इन extension scripts को website में सीधे execute नहीं किया जाता; इनके field mapping और size logic को सुरक्षित तरीके से website/companion adapter में port करना होगा।
