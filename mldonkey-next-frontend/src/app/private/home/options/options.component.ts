import { AfterViewInit, Component, QueryList, ViewChildren, inject, ChangeDetectionStrategy } from '@angular/core'
import { OptionsService } from 'src/app/services/options.service'
import { OptionSectionComponent } from './option-section/option-section.component'
import { MLStringPair } from 'src/app/core/MLUtils'
import { WebSocketService } from 'src/app/websocket-service.service'
import { MLMsgToSaveOptions } from 'src/app/msg/MLMsgOptions'

@Component({
    selector: 'app-options',
    templateUrl: './options.component.html',
    styleUrls: ['./options.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class OptionsComponent implements AfterViewInit {
    optionService = inject(OptionsService)
    private websocketService = inject(WebSocketService)

    @ViewChildren('optionSection') optionSections: QueryList<OptionSectionComponent>
    confChanged = false

    constructor() {}

    ngAfterViewInit() {
        this.refreshChangedConf()
    }

    refreshChangedConf() {
        for (const section of this.optionSections.toArray()) {
            if (!section)
                continue
            if (section.confChangedValue) {
                this.confChanged = true
                return
            }
        }

        this.confChanged = false
    }

    submitChanges() {
        const changed: MLStringPair[] = []
        for (const section of this.optionSections.toArray())
            for (const optionItem of section.dataSource.data)
                if (optionItem.isChanged())
                    changed.push([ optionItem.name, "" + optionItem.proposedValue ])
        if (changed.length > 0)
            this.websocketService.sendMsg(new MLMsgToSaveOptions(changed))
        for (const section of this.optionSections.toArray())
            section.submitChanges()
    }

    dropChanges() {
        for (const section of this.optionSections.toArray())
            section.dropChanges()
    }
}
