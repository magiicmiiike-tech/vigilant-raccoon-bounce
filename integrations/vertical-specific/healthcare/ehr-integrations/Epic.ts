import axios from 'axios';

export class EpicEHRClient {
  private oauthToken: string;

  constructor(token: string) {
    this.oauthToken = token;
  }

  /**
   * 2026 Spec: Real-time update of Encounter Notes from Voice AI transcription.
   */
  async updateEncounter(patientId: string, encounterId: string, transcript: string) {
    const fhirPayload = {
      resourceType: "DocumentReference",
      status: "current",
      subject: { reference: `Patient/${patientId}` },
      content: [{
        attachment: {
          contentType: "text/plain",
          data: Buffer.from(transcript).toString('base64'),
          title: "AI Voice Consultation Summary"
        }
      }],
      context: { encounter: [{ reference: `Encounter/${encounterId}` }] }
    };

    return await axios.post(`${process.env.EPIC_FHIR_URL}/DocumentReference`, fhirPayload, {
      headers: { Authorization: `Bearer ${this.oauthToken}` }
    });
  }
}
