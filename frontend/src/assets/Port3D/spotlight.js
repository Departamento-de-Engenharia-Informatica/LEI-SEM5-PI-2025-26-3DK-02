// spotlight.js
import * as THREE from 'three';

/**
 * Sistema de Spotlight Dinâmico para Port3D
 * US 4.2.5: Ilumina o elemento selecionado com um spotlight que segue a câmara
 * Ativa apenas para grupos com 4 ou mais elementos
 */
export class DynamicSpotlight {
  constructor(scene, camera) {
    this.scene = scene;
    this.camera = camera;
    this.spotlight = null;
    this.targetObject = new THREE.Object3D();
    this.isActive = false;
    this.currentTarget = null;

    this.initSpotlight();
  }

  initSpotlight() {
    // Criar o spotlight com penumbra visível
    this.spotlight = new THREE.SpotLight(0xffffff, 500); // Intensidade inicial alta

    // Configurações para penumbra clara e visível (US 4.2.5 requirement)
    this.spotlight.angle = Math.PI / 6; // 30 graus - cone de luz
    this.spotlight.penumbra = 0.6; // 60% de penumbra para transição suave e VISÍVEL
    this.spotlight.decay = 1; // Decay natural da luz
    this.spotlight.distance = 1000; // Alcance da luz
    this.spotlight.castShadow = true;

    // Configurações de sombra para melhor qualidade visual
    this.spotlight.shadow.mapSize.width = 2048;
    this.spotlight.shadow.mapSize.height = 2048;
    this.spotlight.shadow.camera.near = 1;
    this.spotlight.shadow.camera.far = 200;
    this.spotlight.shadow.camera.fov = 40;

    // Adicionar o objeto alvo à cena
    this.scene.add(this.targetObject);
    this.spotlight.target = this.targetObject;

    // Inicialmente desativado (invisível)
    this.spotlight.visible = false;
    this.scene.add(this.spotlight);
  }

  /**
   * Atualiza o spotlight para iluminar um elemento selecionado
   * US 4.2.5: Apenas ativa se o grupo tiver 4 ou mais elementos
   *
   * @param {THREE.Object3D} selectedElement - Elemento 3D selecionado
   * @param {Array} allInteractableObjects - Todos os objetos interativos da cena
   */
  updateTarget(selectedElement, allInteractableObjects = []) {
    if (!selectedElement || !selectedElement.userData) {
      this.deactivate();
      return;
    }

    // Obter o tipo e info do elemento selecionado
    const elementType = selectedElement.userData.type;
    const elementInfo = selectedElement.userData.info;

    // Contar quantos elementos do mesmo tipo existem na cena
    const sameTypeElements = this.countSameTypeElements(elementType, allInteractableObjects);

    console.log(`Spotlight: Elemento "${elementType}" selecionado. Total deste tipo: ${sameTypeElements}`);

    // US 4.2.5: Apenas ativar se houver 4 ou mais elementos do mesmo tipo
    if (sameTypeElements < 4) {
      console.log(`Spotlight: Desativado (apenas ${sameTypeElements} elementos, necessário >= 4)`);
      this.deactivate();
      return;
    }

    console.log(`Spotlight: Ativado para "${elementType}" (${sameTypeElements} elementos)`);

    this.currentTarget = selectedElement;
    this.isActive = true;
    this.spotlight.visible = true;

    // Obter a posição central do elemento selecionado
    const centerPosition = this.getElementCenter(selectedElement);

    // Atualizar a posição do target para o centro do elemento
    this.targetObject.position.copy(centerPosition);

    // Posicionar o spotlight relativo à câmara
    this.updateSpotlightPosition();
  }

  /**
   * Conta quantos elementos do mesmo tipo existem na cena
   * @param {string} elementType - Tipo do elemento (ex: 'Dock', 'Vessel', 'STS Crane')
   * @param {Array} allObjects - Todos os objetos interativos
   * @returns {number} - Quantidade de elementos do mesmo tipo
   */
  countSameTypeElements(elementType, allObjects) {
    return allObjects.filter(obj => {
      return obj.userData && obj.userData.type === elementType;
    }).length;
  }

  /**
   * Obtém o centro geométrico de um objeto 3D
   * @param {THREE.Object3D} object - Objeto para calcular o centro
   * @returns {THREE.Vector3} - Posição central do objeto
   */
  getElementCenter(object) {
    const centerPosition = new THREE.Vector3();

    // Criar uma bounding box para obter o centro exato do objeto
    const box = new THREE.Box3().setFromObject(object);
    box.getCenter(centerPosition);

    return centerPosition;
  }

  /**
   * Atualiza a posição do spotlight baseado na posição da câmara
   * O spotlight segue a câmara mas mantém o foco no elemento selecionado
   */
  updateSpotlightPosition() {
    if (!this.isActive || !this.currentTarget) return;

    // Calcular a direção em que a câmara está a olhar
    const cameraDirection = new THREE.Vector3();
    this.camera.getWorldDirection(cameraDirection);

    // Posicionar o spotlight ligeiramente acima e atrás da câmara
    // Isto cria o efeito de "seguir a câmara" enquanto ilumina o alvo
    const offset = new THREE.Vector3()
      .copy(cameraDirection)
      .multiplyScalar(-8); // Distância atrás da câmara

    offset.y += 15; // Elevar o spotlight acima da câmara para melhor ângulo

    this.spotlight.position.copy(this.camera.position).add(offset);
  }

  /**
   * Desativa o spotlight (torna-o invisível)
   */
  deactivate() {
    this.isActive = false;
    this.spotlight.visible = false;
    this.currentTarget = null;
    console.log('Spotlight: Desativado');
  }

  /**
   * Atualiza o spotlight a cada frame (deve ser chamado no loop de animação)
   * Isto garante que o spotlight acompanha a câmara suavemente
   */
  update() {
    if (this.isActive) {
      this.updateSpotlightPosition();
    }
  }

  /**
   * Ajusta a intensidade do spotlight
   * @param {number} intensity - Nova intensidade (padrão: 3)
   */
  setIntensity(intensity) {
    this.spotlight.intensity = intensity;
  }

  /**
   * Ajusta o ângulo do cone de luz do spotlight
   * @param {number} angle - Novo ângulo em radianos (padrão: PI/6)
   */
  setAngle(angle) {
    this.spotlight.angle = angle;
  }

  /**
   * Ajusta a penumbra (transição suave entre luz e sombra)
   * @param {number} penumbra - Valor entre 0 e 1 (0 = borda dura, 1 = muito suave)
   */
  setPenumbra(penumbra) {
    this.spotlight.penumbra = Math.max(0, Math.min(1, penumbra));
  }

  /**
   * Remove o spotlight da cena (cleanup)
   */
  dispose() {
    this.scene.remove(this.spotlight);
    this.scene.remove(this.targetObject);
    this.spotlight.dispose();
  }
}
