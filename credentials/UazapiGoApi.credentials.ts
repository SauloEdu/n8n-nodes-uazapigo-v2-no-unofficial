import {
    ICredentialType,
    INodeProperties,
} from 'n8n-workflow';

export class UazapiGoApi implements ICredentialType {
    name = 'uazapiGoApi';
    displayName = 'UazapiGo Admin API';
    properties: INodeProperties[] = [
        {
            displayName: 'Admin Token',
            name: 'admintoken',
            type: 'string',
            typeOptions: {
                password: true,
            },
            default: '',
            description: 'Insira o seu Admin Token para operações administrativas.',
        },
    ];
}