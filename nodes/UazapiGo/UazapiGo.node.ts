import {
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	NodeOperationError,
	INodeProperties,
	NodeConnectionType,
} from 'n8n-workflow';

export class UazapiGo implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'UazapiGo Unofficial',
		name: 'uazapiGo',
		icon: 'file:uazapigo.svg',
		group: ['communication'],
		version: 2.1, // Version bump for the change
		subtitle: '={{$parameter["resource"] + ": " + $parameter["operation"]}}',
		description: 'Interage com a API uazapiGO para gerenciar instâncias e enviar mensagens',
		defaults: {
			name: 'UazapiGo',
		},
		inputs: [NodeConnectionType.Main],
		outputs: [NodeConnectionType.Main],
		usableAsTool: true,
		credentials: [
			{
				name: 'uazapiGoApi',
				required: false,
			},
		],
		properties: [
			// RESOURCE SELECTOR
			{
				displayName: 'Categoria',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Administração', value: 'admin' },
					{ name: 'Instancia', value: 'instance' },
					{ name: 'Perfil', value: 'profile' },
					{ name: 'Webhooks e SSE', value: 'webhook' },
					{ name: 'Enviar Mensagem', value: 'sendMessage' },
				],
				default: 'sendMessage',
			},

			// OPERATIONS - ADMIN
			{
				displayName: 'Operação',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['admin'] } },
				options: [
					{ name: 'Criar Instancia', value: 'createInstance', description: 'Cria uma nova instância do WhatsApp' },
					{ name: 'Listar todas as instâncias', value: 'listInstances', description: 'Retorna uma lista completa de todas as instâncias do sistema' },
					{ name: 'Atualizar campos administrativos', value: 'updateAdminFields', description: 'Atualiza os campos adminField01 e adminField02 de uma instância' },
					{ name: 'Ver Webhook Global', value: 'getGlobalWebhook', description: 'Retorna a configuração atual do webhook global' },
					{ name: 'Configurar Webhook Global', value: 'setGlobalWebhook', description: 'Configura um webhook global que receberá eventos de todas as instâncias' },
				],
				default: 'createInstance',
			},
			// OPERATIONS - INSTANCE
			{
				displayName: 'Operação',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['instance'] } },
				options: [
					{ name: 'Conectar instância ao WhatsApp', value: 'connect', description: 'Inicia o processo de conexão de uma instância' },
					{ name: 'Desconectar instância', value: 'disconnect', description: 'Desconecta a instância do WhatsApp, encerrando a sessão atual' },
					{ name: 'Verificar status da instância', value: 'status', description: 'Retorna o status atual de uma instância' },
					{ name: 'Atualizar nome da instância', value: 'updateName', description: 'Atualiza o nome de uma instância WhatsApp existente' },
					{ name: 'Deletar instância', value: 'delete', description: 'Remove a instância do sistema' },
					{ name: 'Buscar configurações de privacidade', value: 'getPrivacy', description: 'Busca as configurações de privacidade atuais da instância' },
					{ name: 'Alterar configurações de privacidade', value: 'setPrivacy', description: 'Altera uma ou múltiplas configurações de privacidade' },
				],
				default: 'connect',
			},
			// OPERATIONS - PROFILE
			{
				displayName: 'Operação',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['profile'] } },
				options: [
					{ name: 'Altera o nome do perfil do WhatsApp', value: 'setName', description: 'Altera o nome de exibição do perfil da instância' },
					{ name: 'Altera a imagem do perfil do WhatsApp', value: 'setImage', description: 'Altera a imagem de perfil da instância' },
				],
				default: 'setName',
			},
			// OPERATIONS - WEBHOOK
			{
				displayName: 'Operação',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['webhook'] } },
				options: [
					{ name: 'Ver Webhook da Instância', value: 'getWebhook', description: 'Retorna a configuração atual do webhook da instância' },
					{ name: 'Configurar Webhook da Instância', value: 'setWebhook', description: 'Gerencia a configuração de webhooks para a instância' },
				],
				default: 'getWebhook',
			},
			// OPERATIONS - SEND MESSAGE
			{
				displayName: 'Operação',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['sendMessage'] } },
				options: [
					{ name: 'Enviar mensagem de texto', value: 'sendText', description: 'Envia uma mensagem de texto para um contato ou grupo' },
					{ name: 'Enviar mídia', value: 'sendMedia', description: 'Envia mídia como imagem, vídeo, áudio ou documento' },
				],
				default: 'sendText',
			},

			// COMMON FIELDS
			{
				displayName: 'Url',
				name: 'url',
				type: 'string',
				required: true,
				default: 'https://api.uazapigo.com',
				description: 'URL base da API uazapiGO. (Esse campo pode ser definido pela ia)',
			},
			{
				displayName: 'Token da Instância',
				name: 'token',
				type: 'string',
				default: '',
				description: 'Token de autenticação da instância específica. Não é uma credencial. (Esse campo pode ser definido pela ia)',
				displayOptions: {
					show: {
						resource: ['instance', 'profile', 'webhook', 'sendMessage'],
					},
				},
			},

			// --- FIELDS FOR ADMIN ---
			{
				displayName: 'Nome da Instância',
				name: 'name',
				type: 'string',
				default: '',
				description: 'Nome para a nova instância. (Esse campo pode ser definido pela ia)',
				displayOptions: { show: { resource: ['admin'], operation: ['createInstance'] } },
			},
			{
				displayName: 'Nome do Sistema',
				name: 'systemName',
				type: 'string',
				default: '',
				description: 'Nome do sistema (opcional). (Esse campo pode ser definido pela ia)',
				displayOptions: { show: { resource: ['admin'], operation: ['createInstance'] } },
			},
			{
				displayName: 'ID da Instancia',
				name: 'instanceId',
				type: 'string',
				default: '',
				description: 'ID da instância a ser atualizada',
				displayOptions: { show: { resource: ['admin'], operation: ['updateAdminFields'] } },
			},
			{
				displayName: 'Campo Administrador 1',
				name: 'adminField01',
				type: 'string',
				default: '',
				description: 'Campo administrativo 1 para metadados personalizados. (Esse campo pode ser definido pela ia)',
				displayOptions: { show: { resource: ['admin'], operation: ['createInstance', 'updateAdminFields'] } },
			},
			{
				displayName: 'Campo Administrador 2',
				name: 'adminField02',
				type: 'string',
				default: '',
				description: 'Campo administrativo 2 para metadados personalizados. (Esse campo pode ser definido pela ia)',
				displayOptions: { show: { resource: ['admin'], operation: ['createInstance', 'updateAdminFields'] } },
			},
			{
				displayName: 'URL do Webhook',
				name: 'webhookUrl',
				type: 'string',
				default: 'https://',
				placeholder: 'https://meusite.com/webhook',
				description: 'URL para receber os eventos do webhook. (Esse campo pode ser definido pela ia)',
				displayOptions: { show: { resource: ['admin', 'webhook'], operation: ['setGlobalWebhook', 'setWebhook'] } },
			},
			{
				displayName: 'Eventos',
				name: 'events',
				type: 'multiOptions',
				description: 'Selecione os eventos para monitorar. (Esse campo pode ser definido pela ia)',
				options: [
					{ name: 'Connection', value: 'connection' },
					{ name: 'History', value: 'history' },
					{ name: 'Messages', value: 'messages' },
					{ name: 'Messages Update', value: 'messages_update' },
					{ name: 'Call', value: 'call' },
					{ name: 'Contacts', value: 'contacts' },
					{ name: 'Presence', value: 'presence' },
					{ name: 'Groups', value: 'groups' },
					{ name: 'Labels', value: 'labels' },
					{ name: 'Chats', value: 'chats' },
					{ name: 'Chat Labels', value: 'chat_labels' },
					{ name: 'Blocks', value: 'blocks' },
					{ name: 'Leads', value: 'leads' },
					{ name: 'Sender', value: 'sender' },
				],
				default: [],
				displayOptions: { show: { resource: ['admin', 'webhook'], operation: ['setGlobalWebhook', 'setWebhook'] } },
			},

			// --- FIELDS FOR INSTANCE ---
			{
				displayName: 'Gerar QR Code',
				name: 'qrCode',
				type: 'boolean',
				default: true,
				description: 'Se true, gera um QR Code. Se false, usa o número de telefone para pareamento. (Esse campo pode ser definido pela ia)',
				displayOptions: { show: { resource: ['instance'], operation: ['connect'] } },
			},
			{
				displayName: 'Número de Telefone',
				name: 'number',
				type: 'string',
				default: '',
				description: 'Número para pareamento no formato internacional. Aparece apenas se "Gerar QR Code" for falso. (Esse campo pode ser definido pela ia)',
				displayOptions: {
					show: {
						resource: ['instance'],
						operation: ['connect'],
						qrCode: [false],
					},
				},
			},
			{
				displayName: 'Nome da Instância',
				name: 'name',
				type: 'string',
				default: '',
				description: 'Novo nome para a instância. (Esse campo pode ser definido pela ia)',
				displayOptions: { show: { resource: ['instance'], operation: ['updateName'] } },
			},
			{
				displayName: 'Configurações',
				name: 'privacySettings',
				type: 'fixedCollection',
				typeOptions: { multipleValues: true },
				placeholder: 'Adicionar Configuração',
				default: {},
				description: 'Configurações de privacidade a serem alteradas. (Esse campo pode ser definido pela ia)',
				displayOptions: { show: { resource: ['instance'], operation: ['setPrivacy'] } },
				options: [
					{
						name: 'setting',
						displayName: 'Configuração',
						values: [
							{
								displayName: 'Chave',
								name: 'key',
								type: 'options',
								default: 'groupadd',
								options: [
									{ name: 'Adicionar grupos', value: 'groupadd' },
									{ name: 'Ver por último', value: 'last' },
									{ name: 'Ver Status', value: 'status' },
									{ name: 'Ver foto de perfil', value: 'profile' },
									{ name: 'Confirmar leitura', value: 'readreceipts' },
									{ name: 'Ver status online', value: 'online' },
									{ name: 'Fazer chamadas', value: 'calladd' },
								],
							},
							{
								displayName: 'Valor',
								name: 'value',
								type: 'options',
								default: 'all',
								options: [
									{ name: 'Todos', value: 'all' },
									{ name: 'Apenas contatos', value: 'contacts' },
									{ name: 'Contatos exceto bloqueados', value: 'contact_blacklist' },
									{ name: 'Ninguém', value: 'none' },
									{ name: 'Corresponder ao visto por último', value: 'match_last_seen' },
									{ name: 'Números conhecidos', value: 'known' },
								],
							},
						],
					},
				],
			},

			// --- FIELDS FOR PROFILE ---
			{
				displayName: 'Nome do Perfil',
				name: 'name',
				type: 'string',
				default: '',
				description: 'Novo nome de exibição para o perfil do WhatsApp. (Esse campo pode ser definido pela ia)',
				displayOptions: { show: { resource: ['profile'], operation: ['setName'] } },
			},
			{
				displayName: 'Imagem do Perfil',
				name: 'image',
				type: 'string',
				default: '',
				description: 'URL, Base64 da imagem, ou "remove" para apagar. (Esse campo pode ser definido pela ia)',
				displayOptions: { show: { resource: ['profile'], operation: ['setImage'] } },
			},

			// --- FIELDS FOR SEND MESSAGE ---
			{
				displayName: 'Número do Destinatário',
				name: 'number',
				type: 'string',
				required: true,
				default: '',
				description: 'Número do destinatário no formato internacional. (Esse campo pode ser definido pela ia)',
				displayOptions: { show: { resource: ['sendMessage'] } },
			},
			{
				displayName: 'Texto da Mensagem',
				name: 'text',
				type: 'string',
				default: '',
				description: 'Conteúdo da mensagem (caption para mídias). (Esse campo pode ser definido pela ia)',
				displayOptions: { show: { resource: ['sendMessage'] } },
			},
			// --- Personalizar (Send Text) ---
			{
				displayName: 'Personalizar Envio',
				name: 'personalizar',
				type: 'fixedCollection',
				typeOptions: { multipleValues: true },
				placeholder: 'Adicionar Personalização',
				default: {},
				description: 'Opções avançadas para o envio de texto. (Esse campo pode ser definido pela ia)',
				displayOptions: { show: { resource: ['sendMessage'], operation: ['sendText'] } },
				options: [
					{
						name: 'options',
						displayName: 'Opções',
						values: [
							{
								displayName: 'Key',
								name: 'key',
								type: 'options',
								default: 'linkPreview',
								options: [
									{ name: 'Preview do link', value: 'linkPreview' },
									{ name: 'Título do link', value: 'linkPreviewTitle' },
									{ name: 'Descrição do link', value: 'linkPreviewDescription' },
									{ name: 'Imagem do link', value: 'linkPreviewImage' },
									{ name: 'Responder mensagem', value: 'replyid' },
									{ name: 'Mencionar números', value: 'mentions' },
									{ name: 'Marcar como lida após o envio', value: 'readchat' },
									{ name: 'Delay', value: 'delay' },
									{ name: 'Marcar como encaminhada', value: 'forward' },
								],
							},
							{
								displayName: 'Valor (Texto)',
								name: 'valueText',
								type: 'string',
								default: '',
								displayOptions: {
									show: {
										key: ['linkPreviewTitle', 'linkPreviewDescription', 'linkPreviewImage', 'replyid', 'mentions'],
									},
								},
							},
							{
								displayName: 'Valor (Booleano)',
								name: 'valueBoolean',
								type: 'boolean',
								default: false,
								displayOptions: {
									show: {
										key: ['linkPreview', 'readchat', 'forward'],
									},
								},
							},
							{
								displayName: 'Imagem Grande',
								name: 'linkPreviewLarge',
								type: 'boolean',
								default: false,
								description: 'Se true, usa a imagem grande para o preview',
								displayOptions: {
									show: {
										key: ['linkPreviewImage'],
									},
								},
							},
							{
								displayName: 'Valor (Número)',
								name: 'valueNumber',
								type: 'number',
								default: 1000,
								displayOptions: {
									show: {
										key: ['delay'],
									},
								},
							},
						],
					},
				],
			},
			// --- Tipo de Mídia (Send Media) ---
			{
				displayName: 'Tipo de Mídia',
				name: 'mediaType',
				type: 'options',
				options: [
					{ name: 'Imagem', value: 'image' },
					{ name: 'Vídeo', value: 'video' },
					{ name: 'Documento', value: 'document' },
					{ name: 'Áudio', value: 'audio' },
					{ name: 'Mensagem de Áudio (PTT)', value: 'ptt' },
					{ name: 'Figurinha', value: 'sticker' },
				],
				default: 'image',
				description: 'Selecione o tipo de mídia a ser enviada. (Esse campo pode ser definido pela ia)',
				displayOptions: { show: { resource: ['sendMessage'], operation: ['sendMedia'] } },
			},
			{
				displayName: 'Arquivo (URL ou Base64)',
				name: 'file',
				type: 'string',
				default: '',
				description: 'Link ou conteúdo Base64 do arquivo de mídia. (Esse campo pode ser definido pela ia)',
				displayOptions: { show: { resource: ['sendMessage'], operation: ['sendMedia'] } },
			},
			{
				displayName: 'Nome do Arquivo',
				name: 'docName',
				type: 'string',
				default: '',
				description: 'Nome do arquivo que aparecerá para o usuário (apenas para Documento). (Esse campo pode ser definido pela ia)',
				displayOptions: {
					show: {
						resource: ['sendMessage'],
						operation: ['sendMedia'],
						mediaType: ['document'],
					},
				},
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		for (let i = 0; i < items.length; i++) {
			try {
				const resource = this.getNodeParameter('resource', i) as string;
				const operation = this.getNodeParameter('operation', i) as string;

                // --- ALTERAÇÃO AQUI ---
                // Pega a URL inserida pelo usuário
                const userUrl = this.getNodeParameter('url', i) as string;
                // Remove http:// ou https:// do início e depois garante que https:// esteja presente
                const baseUrl = `https://${userUrl.replace(/^(https?:\/\/)/, '')}`;
                // --- FIM DA ALTERAÇÃO ---

				const headers: { [key: string]: string } = {
					'Accept': 'application/json',
					'Content-Type': 'application/json',
				};
				const body: { [key: string]: any } = {};
				let endpoint = '';
				let method: 'GET' | 'POST' | 'DELETE' = 'GET';

				// Lógica de autenticação
				if (resource === 'admin') {
					const credentials = await this.getCredentials('uazapiGoApi');
					if (credentials) {
						headers.admintoken = credentials.admintoken as string;
					} else {
						throw new NodeOperationError(this.getNode(), 'Credenciais de Admin não encontradas.', { itemIndex: i });
					}
				} else {
					headers.token = this.getNodeParameter('token', i) as string;
				}

				// LÓGICA POR RECURSO E OPERAÇÃO
				switch (resource) {
					case 'admin':
						switch (operation) {
							case 'createInstance':
								method = 'POST';
								endpoint = '/instance/init';
								body.name = this.getNodeParameter('name', i) as string;
								body.systemName = this.getNodeParameter('systemName', i, '') as string;
								body.adminField01 = this.getNodeParameter('adminField01', i, '') as string;
								body.adminField02 = this.getNodeParameter('adminField02', i, '') as string;
								break;
							case 'listInstances':
								method = 'GET';
								endpoint = '/instance/all';
								break;
							case 'updateAdminFields':
								method = 'POST';
								endpoint = '/instance/updateAdminFields';
								body.id = this.getNodeParameter('instanceId', i) as string;
								body.adminField01 = this.getNodeParameter('adminField01', i, '') as string;
								body.adminField02 = this.getNodeParameter('adminField02', i, '') as string;
								break;
							case 'getGlobalWebhook':
								method = 'GET';
								endpoint = '/globalwebhook';
								break;
							case 'setGlobalWebhook':
								method = 'POST';
								endpoint = '/globalwebhook';
								const globalWebhookUrlRaw = this.getNodeParameter('webhookUrl', i) as string;
								body.url = `https://${globalWebhookUrlRaw.replace(/^(https?:\/\/)/, '')}`;
								body.events = this.getNodeParameter('events', i) as string[];
								break;
						}
						break;
					case 'instance':
						switch (operation) {
							case 'connect':
								method = 'POST';
								endpoint = '/instance/connect';
								const qrCode = this.getNodeParameter('qrCode', i) as boolean;
								if (!qrCode) {
									body.phone = this.getNodeParameter('number', i) as string;
								}
								break;
							case 'disconnect':
								method = 'POST';
								endpoint = '/instance/disconnect';
								break;
							case 'status':
								method = 'GET';
								endpoint = '/instance/status';
								break;
							case 'updateName':
								method = 'POST';
								endpoint = '/instance/updateInstanceName';
								body.name = this.getNodeParameter('name', i) as string;
								break;
							case 'delete':
								method = 'DELETE';
								endpoint = '/instance';
								break;
							case 'getPrivacy':
								method = 'GET';
								endpoint = '/instance/privacy';
								break;
							case 'setPrivacy':
								method = 'POST';
								endpoint = '/instance/privacy';
								const settings = this.getNodeParameter('privacySettings.setting', i, []) as Array<{ key: string; value: string }>;
								for (const setting of settings) {
									body[setting.key] = setting.value;
								}
								break;
						}
						break;
					case 'profile':
						switch (operation) {
							case 'setName':
								method = 'POST';
								endpoint = '/profile/name';
								body.name = this.getNodeParameter('name', i) as string;
								break;
							case 'setImage':
								method = 'POST';
								endpoint = '/profile/image';
								body.image = this.getNodeParameter('image', i) as string;
								break;
						}
						break;
					case 'webhook':
						switch (operation) {
							case 'getWebhook':
								method = 'GET';
								endpoint = '/webhook';
								break;
							case 'setWebhook':
								method = 'POST';
								endpoint = '/webhook';
								const webhookUrlRaw = this.getNodeParameter('webhookUrl', i) as string;
								body.url = `https://${webhookUrlRaw.replace(/^(https?:\/\/)/, '')}`;
								body.events = this.getNodeParameter('events', i) as string[];
								break;
						}
						break;
					case 'sendMessage':
						body.number = this.getNodeParameter('number', i) as string;
						body.text = this.getNodeParameter('text', i, '') as string;
						switch (operation) {
							case 'sendText':
								method = 'POST';
								endpoint = '/send/text';
								const personalizar = this.getNodeParameter('personalizar.options', i, []) as Array<{ key: string; valueText: string; valueBoolean: boolean; valueNumber: number; linkPreviewLarge?: boolean }>;
								for (const option of personalizar) {
									if (option.key === 'linkPreviewImage' && option.linkPreviewLarge) {
										body.linkPreviewLarge = true;
										body.linkPreviewImage = option.valueText;
									} else {
										const valueMap: { [key: string]: any } = {
											linkPreviewTitle: option.valueText,
											linkPreviewDescription: option.valueText,
											linkPreviewImage: option.valueText,
											replyid: option.valueText,
											mentions: option.valueText,
											linkPreview: option.valueBoolean,
											readchat: option.valueBoolean,
											forward: option.valueBoolean,
											delay: option.valueNumber,
										};
										if (valueMap[option.key] !== undefined) {
											body[option.key] = valueMap[option.key];
										}
									}
								}
								break;
							case 'sendMedia':
								method = 'POST';
								endpoint = '/send/media';
								const mediaType = this.getNodeParameter('mediaType', i) as string;
								body.type = mediaType;
								body.file = this.getNodeParameter('file', i) as string;
								if (mediaType === 'document') {
									body.docName = this.getNodeParameter('docName', i, '') as string;
								}
								break;
						}
						break;
				}

				// Remove empty optional fields from body to keep the request clean
				Object.keys(body).forEach(key => {
					if (body[key] === '' || body[key] === null || body[key] === undefined) {
						delete body[key];
					}
				});

				const response = await this.helpers.httpRequest({
					url: `${baseUrl}${endpoint}`,
					method,
					headers,
					body,
					json: true,
				});

				returnData.push({ json: response });

			} catch (error: any) {
				if (this.continueOnFail()) {
					returnData.push({ json: { error: error.message }, error });
					continue;
				}
				throw error;
			}
		}

		return [this.helpers.returnJsonArray(returnData)];
	}
}