import { Kafka } from 'kafkajs';
import PDFDocument from 'pdfkit';
import { ComplianceLedger } from '../../../agent/utils/compliance_ledger';

export class LedgerBridge {
  private kafka = new Kafka({ brokers: [process.env.KAFKA_BROKERS!] });
  private consumer = this.kafka.consumer({ groupId: 'compliance-group' });

  async start() {
    await this.consumer.connect();
    await this.consumer.subscribe({ topic: 'call.ended', fromBeginning: false });

    await this.consumer.run({
      eachMessage: async ({ message }) => {
        const callData = JSON.parse(message.value!.toString());
        await this.generateSealedCertificate(callData);
      },
    });
  }

  private async generateSealedCertificate(data: any) {
    const doc = new PDFDocument();
    doc.text(`Interaction Certificate: ${data.call_id}`);
    doc.text(`Transcript: ${data.transcript}`);
    
    // Seal with the logic from compliance ledger
    const ledger = new ComplianceLedger();
    const seal = await ledger.log_interaction_proof(data.call_id, data.transcript, data.metadata);
    
    doc.text(`Digital Seal (SHA3-512): ${seal}`);
    doc.end();
    // In production, stream this to S3 Object Lock (WORM)
  }
}
