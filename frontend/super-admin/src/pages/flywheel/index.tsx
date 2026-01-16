import React from 'react';

export default function IntelligenceFlywheel() {
  const [lowConfidenceTurns, setTurns] = React.useState<any[]>([]);

  React.useEffect(() => {
    const fetchTurns = async () => {
      try {
        const response = await fetch('/api/v1/intelligence/flywheel/low-confidence');
        const data = await response.json();
        setTurns(data);
      } catch (error) {
        console.error('Failed to fetch low confidence turns:', error);
      }
    };

    fetchTurns();
  }, []);

  const handleCorrection = async (turnId: string, correctedText: string) => {
    // 2026 Pattern: Direct Qdrant Upsert via the Integration Service
    await fetch('/api/v1/intelligence/flywheel/correct', {
      method: 'POST',
      body: JSON.stringify({ turnId, correctedText })
    });
    // Remove from UI list after correction
  };

  return (
    <div className="p-10">
      <h1 className="text-2xl font-bold mb-4">Intelligence Flywheel</h1>
      <table className="min-w-full divide-y divide-gray-200">
        <thead>
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User Query</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">AI Response</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Confidence</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {lowConfidenceTurns.map((turn: any) => (
            <tr key={turn.id}>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{turn.query}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-red-500">{turn.response}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{turn.score * 100}%</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const correctedText = (e.target as any).elements.correctedText.value;
                  handleCorrection(turn.id, correctedText);
                }}>
                  <input type="text" name="correctedText" className="border rounded px-2 py-1" />
                  <button type="submit" className="ml-2 text-indigo-600 hover:text-indigo-900">
                    Correct & Sync Qdrant
                  </button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
