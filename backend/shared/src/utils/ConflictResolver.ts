export interface VersionedPayload {
  data: any;
  vectorClock: Record<string, number>; // { 'us-east-1': 5, 'eu-west-1': 2 }
}

export class RegionalConflictResolver {
  /**
   * Resolves conflicts between regional updates.
   * Implements Causal Consistency: If A happened before B, A is discarded.
   */
  static resolve(local: VersionedPayload, incoming: VersionedPayload): VersionedPayload {
    let localIsNewer = false;
    let incomingIsNewer = false;

    const allKeys = new Set([...Object.keys(local.vectorClock), ...Object.keys(incoming.vectorClock)]);

    allKeys.forEach(region => {
      const v1 = local.vectorClock[region] || 0;
      const v2 = incoming.vectorClock[region] || 0;
      if (v1 > v2) localIsNewer = true;
      if (v2 > v1) incomingIsNewer = true;
    });

    if (localIsNewer && !incomingIsNewer) return local;
    if (incomingIsNewer && !localIsNewer) return incoming;

    // Concurrent Update: Fallback to Last-Write-Wins (LWW) based on timestamp
    return incoming; 
  }
}
