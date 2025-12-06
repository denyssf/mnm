export interface ElectronAPI {
  onSocketStatus: (callback: (status: string) => void) => void;
  onPrintOrder: (callback: (order: any) => void) => void;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}

const statusElement = document.getElementById('status');

window.electronAPI.onSocketStatus((status: string) => {
  console.log('RENDERER: Status do Socket recebido:', status);
  if (statusElement) {
    statusElement.textContent = status;
    statusElement.style.color = status === 'Conectado' ? 'green' : 'red';
  }
});

window.electronAPI.onPrintOrder((order: any) => {
  console.log('RENDERER: Pedido recebido para impressão!', order);
  alert(`Novo pedido recebido para impressão: ${order.id}`);
});