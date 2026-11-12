
import { PDFDocument } from 'pdf-lib';
import fs from 'fs';

async function listFields() {
    try {
        const pdfBytes = fs.readFileSync('public/standard-lease.pdf');
        const pdfDoc = await PDFDocument.load(pdfBytes);
        const form = pdfDoc.getForm();
        const fields = form.getFields();

        console.log('--- Fields Found in PDF ---');
        fields.forEach(field => {
            const type = field.constructor.name;
            const name = field.getName();
            console.log(`Type: ${type}, Name: "${name}"`);
        });
        console.log('---------------------------');

    } catch (err) {
        console.error('Error reading PDF:', err);
    }
}

listFields();
